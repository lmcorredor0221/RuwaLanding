// Las rutas públicas nunca devuelven campos de la solicitud ni detalles del proveedor.
const { TableClient, AzureSASCredential } = require("@azure/data-tables");

const LIMIT = 12288;
const ROLES = new Set(["rector", "decano", "coordinador", "docente", "innovacion"]);
const limits = { nombre: 100, correo: 254, institucion: 160, rol: 20, contexto: 600 };
const table = "RuwaSolicitudes";

function configuredInbox(env) {
  if (!/^[a-z0-9]{3,24}$/.test(env.RUWA_TABLE_ACCOUNT || "") || !env.RUWA_TABLE_SAS) return null;
  const credential = new AzureSASCredential(env.RUWA_TABLE_SAS.replace(/^\?/, ""));
  return new TableClient(`https://${env.RUWA_TABLE_ACCOUNT}.table.core.windows.net`, table, credential, {
    retryOptions: { maxRetries: 1 }
  });
}

function validate(input) {
  if (!input || typeof input.id !== "string" || input.website || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(input.id || "")) return null;
  const data = {};
  for (const [field, max] of Object.entries(limits)) {
    const value = input[field] ?? "";
    if (typeof value !== "string") return null;
    const clean = value.trim();
    if ((field !== "contexto" && !clean) || clean.length > max) return null;
    if (field !== "contexto" && /[\r\n]/.test(clean)) return null;
    data[field] = clean;
  }
  if (!ROLES.has(data.rol) || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(data.correo)) return null;
  return data;
}

// Límite local por proceso. La clave caduca y nunca se adjunta a la solicitud.
function createLimiter(max = 10) {
  const counts = new Map();
  let until = 0;
  return (source) => {
    if (Date.now() >= until) {
      counts.clear();
      until = Date.now() + 60_000;
    }
    if (counts.size >= 5000 && !counts.has(source)) return false;
    const count = (counts.get(source) || 0) + 1;
    counts.set(source, count);
    return count <= max;
  };
}

// Aviso opcional sin contenido ni identificadores. La bandeja es el registro autoritativo.
function notifier(url, send = fetch) {
  if (!url || !url.startsWith("https://")) return null;
  return async () => {
    const response = await send(url, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ evento: "request_received" }),
      redirect: "error", signal: AbortSignal.timeout(1800)
    });
    if (!response.ok) throw new Error("Aviso no entregado");
  };
}

function handler(inbox, allow = createLimiter(), notify = null) {
  return async (req) => {
    const result = (status, jsonBody = { recibido: false }) => ({
      status, jsonBody, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }
    });
    if (!inbox) return result(503);
    try {
      if (req.method === "GET") {
        // Consultar solo una partición reservada. No listar solicitudes de visitantes.
        const pages = inbox.listEntities({ queryOptions: { filter: "PartitionKey eq 'estado'", select: ["RowKey"] },
          abortSignal: AbortSignal.timeout(3500) }).byPage({ maxPageSize: 1 });
        await pages.next();
        return result(200, { disponible: true });
      }
      if (req.method !== "POST") return result(405);
      if (req.headers.get("sec-fetch-site") === "cross-site") return result(403);
      if (req.headers.get("content-type")?.split(";")[0].trim() !== "application/json") return result(415);
      if (Number(req.headers.get("content-length")) > LIMIT) return result(413);
      const source = req.headers.get("x-azure-clientip") || req.headers.get("x-forwarded-for")?.split(",").at(-1).trim() || "local";
      if (!allow(source)) return result(429);
      const body = await req.text();
      if (Buffer.byteLength(body) > LIMIT) return result(413);
      let input;
      try { input = JSON.parse(body); } catch { return result(400); }
      const data = validate(input);
      if (!data) return result(422);
      const id = input.id;
      const abortSignal = AbortSignal.timeout(7000);
      try {
        await inbox.createEntity({ partitionKey: "demo", rowKey: id, ...data,
          estado: "pendiente", recibida: new Date().toISOString() }, { abortSignal });
        if (notify) {
          try { await notify(); } catch { console.warn("Aviso pendiente. Revisar la bandeja de solicitudes."); }
        }
        return result(201, { recibido: true, id });
      } catch (err) {
        if (err.statusCode !== 409) throw err;
        // Doble clic o pérdida del acuse. Nunca sobrescribir ni aceptar otro contenido con esa clave.
        const saved = await inbox.getEntity("demo", id, { abortSignal });
        if (Object.keys(data).some(k => data[k] !== saved[k])) return result(409);
        return result(200, { recibido: true, id });
      }
    } catch {
      return result(503);
    }
  };
}

module.exports = { handler, configuredInbox, notifier, table, LIMIT };

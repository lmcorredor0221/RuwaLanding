# Ruwa Studio — Landing page

Nueve páginas HTML con estilos y scripts compartidos. La función de solicitudes de demostración está en `api/`. La navegación, la lectura y el contacto por correo funcionan sin el servicio de recepción.

## Requisitos y ejecución local

- Node.js 22 o posterior.

```bash
npm start
```

Abre `http://127.0.0.1:4173`. Puedes cambiar el puerto con `PORT=8080 npm start` (en PowerShell: `$env:PORT=8080; npm start`).

## Pruebas y empaquetado

```bash
npm ci
npm ci --prefix api
npx playwright install chromium
npm run build
npm test
```

El empaquetado genera `site/` a partir de [la lista pública](scripts/site.cjs). Comprueba cada ruta y rechaza archivos ajenos y enlaces simbólicos. Para probar el paquete utilice `node serve.cjs --site`. La integración continua usa ese modo al ejecutar Playwright. Nunca publique la raíz del repositorio.

## Recepción de solicitudes

Sin configuración, el visitante puede escribir a [contacto@ruwastudio.co](mailto:contacto@ruwastudio.co) o copiar el texto de su solicitud para enviarlo por su cuenta. En ese modo, la página solo comprueba disponibilidad. No transmite los campos. El enlace de correo no incluye datos en su URL.

Para ensayar el envío sin salir del equipo, inicie el servicio de tablas de [Azurite](https://learn.microsoft.com/azure/storage/common/storage-use-azurite) en el puerto local 10002 y ejecute `node tests/azurite.cjs`. La prueba crea la tabla si hace falta, inserta tres solicitudes ficticias y comprueba la recepción con permisos de consulta y alta. Reintenta cada una, lee las filas y comprueba los avisos con un destinatario simulado. Use almacenamiento temporal de prueba. En otra consola de PowerShell ejecute lo siguiente.

```powershell
$env:RUWA_USE_AZURITE = '1'
$env:PORT = '4192'
npm start
```

El servidor de desarrollo solo escucha en 127.0.0.1 e ignora la configuración del buzón de producción. En el emulador se muestra «Prueba local». Use únicamente datos ficticios.

### Habilitación del buzón privado

1. Definir un responsable comercial y su suplente, frecuencia de revisión, permisos, retención, atención de solicitudes de eliminación y canal de alertas. Confirmar el buzón corporativo con el equipo. Acordar la política de privacidad antes de captar datos.
2. Preparar una tabla privada `RuwaSolicitudes` en una cuenta de Azure Storage autorizada. Su consumo se factura aparte del alojamiento. Configurar **solo en los ajustes de la función administrada** `RUWA_TABLE_ACCOUNT` (nombre) y `RUWA_TABLE_SAS` (consulta SAS de esa tabla con permisos de lectura y alta, HTTPS, vencimiento y rotación). No usar la clave de cuenta ni incluir secretos en la web o en Git.
3. Opcionalmente, configurar `RUWA_NOTIFY_URL` con el destino HTTPS autorizado que acepte el JSON `{"evento":"request_received"}`. Un fallo del aviso deja la solicitud en la bandeja. Comprobar los pendientes aun si no llega una alerta. No registrar la URL, los cuerpos de las solicitudes ni la firma SAS en telemetría.
4. Revisar en la tabla la partición `demo`, clave UUID de intento, marca UTC `recibida` y estado `pendiente`. Dar al equipo de atención acceso restringido mediante identidad independiente. Registrar la gestión y aplicar la política de retención. El sitio no incluye ninguna ruta de lectura de contactos.
5. En preproducción comprobar permisos, recepción durable, aviso, reintentos, cuotas y cabecera de origen del proxy. El límite del proceso es de diez intentos por origen por minuto y se reinicia por instancia. Verificar protección adicional del perímetro si aumenta el tráfico.

`GET /api/solicitudes` consulta una partición reservada. El POST de JSON admite hasta 12 KiB, comprueba formato y límites, guarda los campos permitidos y devuelve un acuse con la clave. Al reintentar en la misma página sin modificar los datos se reutiliza la clave. Un conflicto solo se confirma si los campos coinciden. El navegador conserva el formulario ante fallo o incertidumbre. El acuse no reserva un horario.

Los eventos locales `ruwa:metric` distinguen apertura de artículo, uso del ejemplo, visita al piloto, ubicación del CTA, inicio de formulario y error. No se integra un proveedor de analítica ni se escriben cookies. El número de solicitudes recibidas se obtiene contando filas únicas del buzón. La realización de la reunión se confirma por el equipo comercial.

## Repositorio fuente

Este repositorio es el origen independiente de la landing de Ruwa Studio. Sus cambios, compilación estática y publicación se versionan aquí y no requieren el repositorio backend de Daniela. La línea base conjunta registra su commit junto con los dos componentes de Daniela, pero los cambios de Ruwa mantienen su propio historial y ciclo de publicación.

## Configuración Azure Free

El destino preparado es la Static Web App `ruwa-landing-free`, con plan **Free**. El flujo [Prepare or deploy Ruwa on Azure Free](.github/workflows/azure-ruwa.yml) se inicia únicamente desde **Actions → Run workflow**, seleccionando `main`. No tiene eventos push, pull request ni horarios. El input `deploy` es `false` por defecto: en ese modo se prepara un artefacto público de siete días sin publicarlo.

El artefacto estático incluye cinco páginas originales, el índice de Fundamentos y tres lecturas, recursos explícitos, robots, sitemap y configuración de Static Web Apps. El job de publicación envía la API por separado. Revise el [registro de pruebas y controles editoriales](docs/landing-daniela.md) antes de publicar.

Para publicar posteriormente deben cumplirse las dos condiciones: seleccionar `deploy: true` y establecer la variable **del repositorio** `AZURE_DEPLOYMENT_ENABLED=true`. La configuración inicial deja esa variable en `false`. El job de publicación usa el entorno GitHub `azure-config`, que debe permitir únicamente la rama `main`, y requiere:

- Variable del repositorio `AZURE_STATIC_WEB_APP_NAME=ruwa-landing-free`.
- Secreto `AZURE_STATIC_WEB_APPS_API_TOKEN` del recurso `ruwa-landing-free`, almacenado preferiblemente en el entorno `azure-config`.

El token identifica el destino real de la acción; el nombre de la variable es una comprobación de la configuración esperada. El token no debe guardarse en archivos ni imprimirse en registros. El flujo no crea infraestructura, cambia de plan, configura dominios ni habilita servicios adicionales. La acción consume el artefacto preparado con `skip_app_build: true` y compila la función administrada de `api/` para Node 22. El servidor local no se publica. Consulte la [configuración de entornos de API](https://learn.microsoft.com/azure/static-web-apps/configuration#select-the-api-language-runtime-version).

El plan Free evita cargos de alojamiento dentro de sus límites de uso. El crédito inicial de USD 200 de una cuenta Azure gratuita vence a los 30 días; no es un saldo mensual. Hay que conservar el límite de gasto activado y revisar el saldo y vencimiento reales de la suscripción. Los presupuestos son alertas y no detienen automáticamente el consumo. La disponibilidad de los recursos cuando termina la prueba depende del estado de la suscripción. [Planes de Static Web Apps](https://learn.microsoft.com/en-us/azure/static-web-apps/plans), [cuenta gratuita](https://azure.microsoft.com/en-us/free/free-account-faq/), [límite de gasto](https://learn.microsoft.com/en-us/azure/cost-management-billing/manage/spending-limit), [presupuestos](https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/tutorial-acm-create-budgets).

Durante la configuración se puede ejecutar el workflow con `deploy: false` para verificar el empaquetado y generar el artefacto. Esta comprobación no publica la landing ni acredita un despliegue realizado. Las acciones están fijadas por SHA: [checkout](https://github.com/actions/checkout), [upload-artifact](https://github.com/actions/upload-artifact), [download-artifact](https://github.com/actions/download-artifact) y [Static Web Apps deploy](https://github.com/Azure/static-web-apps-deploy). La [configuración oficial de publicación](https://learn.microsoft.com/en-us/azure/static-web-apps/build-configuration) describe el token de despliegue y las rutas del artefacto.

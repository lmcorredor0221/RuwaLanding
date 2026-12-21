const { app } = require("@azure/functions");
const { handler, configuredInbox, notifier } = require("./inbox");

app.http("solicitudes", {
  methods: ["GET", "POST"],
  authLevel: "anonymous",
  handler: handler(configuredInbox(process.env), undefined, notifier(process.env.RUWA_NOTIFY_URL))
});

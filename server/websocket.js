import { WebSocketServer } from "ws";
import { MonitorService } from "./monitor.js";

export function setupWebSocket(server) {
  const wss = new WebSocketServer({ server });
  let monitorInstance = null;

  function broadcast(data) {
    const payload = JSON.stringify(data);
    wss.clients.forEach((client) => {
      if (client.readyState === 1) client.send(payload);
    });
  }

  function emitStatus(statusObj) {
    const timestamp = new Date().toLocaleTimeString("pt-BR");
    broadcast({ type: "status", data: { ...statusObj, timestamp } });
  }

  function emitLog(message) {
    const timestamp = new Date().toLocaleTimeString("pt-BR");
    broadcast({ type: "log", message: `[${timestamp}] ${message}` });
  }

  function onVagaEncontrada() {
    broadcast({ type: "ALERTA_VAGA" });
  }

  wss.on("connection", (ws) => {
    ws.on("message", async (message) => {
      let parsed;

      try {
        parsed = JSON.parse(message.toString());
      } catch {
        ws.send(
          JSON.stringify({ type: "error", message: "Mensagem inválida." }),
        );
        return;
      }

      if (parsed.action === "START") {
        if (monitorInstance?.running) return;
        if (monitorInstance) await monitorInstance.stop();

        monitorInstance = new MonitorService(
          emitStatus,
          emitLog,
          onVagaEncontrada,
        );
        monitorInstance.start(parsed.config).catch((error) => {
          emitStatus({
            text: `Erro no monitor: ${error.message}`,
            type: "ERROR",
          });
        });
      }

      if (parsed.action === "STOP") {
        if (monitorInstance) {
          await monitorInstance.stop();
          monitorInstance = null;
        }
      }
    });
  });
}

import { WebSocketServer } from "ws";
import { MonitorService } from "./monitor.js";

export function setupWebSocket(server) {
  const wss = new WebSocketServer({ server });

  wss.on("connection", (ws) => {
    let monitorInstance = null;

    function send(data) {
      if (ws.readyState === 1) ws.send(JSON.stringify(data));
    }

    function emitStatus(statusObj) {
      const timestamp = new Date().toISOString();
      send({ type: "status", data: { ...statusObj, timestamp } });
    }

    function emitLog(message) {
      const timestamp = new Date().toISOString();
      send({ type: "log", message: `[${timestamp}] ${message}` });
    }

    function onVagaEncontrada() {
      send({ type: "ALERTA_VAGA" });
    }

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

    ws.on("close", async () => {
      if (monitorInstance) {
        await monitorInstance.stop();
        monitorInstance = null;
      }
    });
  });
}

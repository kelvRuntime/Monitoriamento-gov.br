import { useEffect, useState, useRef, useCallback } from "react";

export function useSocket(onAlerta, onStatusUpdate) {
  const [logs, setLogs] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const wsRef = useRef(null);
  const pendingMessagesRef = useRef([]);

  const handleAlerta = useCallback(() => {
    if (onAlerta) onAlerta();
  }, [onAlerta]);

  const handleStatusUpdate = useCallback(
    (data) => {
      if (onStatusUpdate) onStatusUpdate(data);
    },
    [onStatusUpdate],
  );

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const defaultHost = import.meta.env.DEV
      ? `${window.location.hostname || "localhost"}:3000`
      : window.location.host;
    const socketUrl =
      import.meta.env.VITE_WS_URL || `${protocol}//${defaultHost}`;
    let reconnectTimer;
    let disposed = false;

    const connect = () => {
      const ws = new WebSocket(socketUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        pendingMessagesRef.current.forEach((message) => ws.send(message));
        pendingMessagesRef.current = [];
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          if (data.type === "log") {
            setLogs((prev) => [...prev, data.message]);
          } else if (data.type === "status") {
            setIsRunning(data.data.text !== "Monitoramento parado.");
            handleStatusUpdate(data.data);
          } else if (data.type === "ALERTA_VAGA") {
            handleAlerta();
          } else if (data.type === "error") {
            setLogs((prev) => [...prev, data.message]);
            handleStatusUpdate({
              text: data.message,
              type: "ERROR",
              timestamp: new Date().toISOString(),
            });
          }
        } catch {
          setLogs((prev) => [
            ...prev,
            "Mensagem inválida recebida do servidor.",
          ]);
        }
      };

      ws.onclose = () => {
        if (!disposed) reconnectTimer = setTimeout(connect, 1000);
      };
    };

    connect();

    return () => {
      disposed = true;
      clearTimeout(reconnectTimer);
      wsRef.current?.close();
      wsRef.current = null;
    };
  }, [handleAlerta, handleStatusUpdate]);

  const sendMessage = (message) => {
    const serializedMessage = JSON.stringify(message);
    const socket = wsRef.current;

    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(serializedMessage);
      return;
    }

    if (!socket || socket.readyState === WebSocket.CONNECTING) {
      pendingMessagesRef.current.push(serializedMessage);
    }
  };

  const sendStart = (config) => {
    sendMessage({ action: "START", config });
  };

  const sendStop = () => {
    sendMessage({ action: "STOP" });
  };

  return { logs, isRunning, sendStart, sendStop };
}

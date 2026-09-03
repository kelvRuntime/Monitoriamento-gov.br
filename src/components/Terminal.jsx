import React, { useEffect, useRef } from "react";

export function Terminal({ logs }) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  return (
    <div className="terminal-container">
      <div className="terminal-header">PAINEL DE LOGS DO MONITOR</div>
      <div className="terminal-body">
        {logs.length === 0 ? (
          <div className="empty-log">Aguardando início das operações...</div>
        ) : (
          logs.map((log, i) => (
            <div key={i} className="log-line">
              {log}
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
}

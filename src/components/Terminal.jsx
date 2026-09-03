import React, { useEffect, useRef } from "react";
import { getText, translateLog } from "../i18n";

export function Terminal({ logs, language }) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  return (
    <div className="terminal-container">
      <div className="terminal-header">{getText(language, "logsTitle")}</div>
      <div className="terminal-body">
        {logs.length === 0 ? (
          <div className="empty-log">{getText(language, "waitingLogs")}</div>
        ) : (
          logs.map((log, i) => (
            <div key={i} className="log-line">
              {translateLog(log, language)}
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
}

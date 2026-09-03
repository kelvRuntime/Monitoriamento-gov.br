import React, { useEffect, useRef } from "react";
import { getText, isImportantLog, translateLog } from "../i18n";

export function Terminal({ logs, language }) {
  const endRef = useRef(null);
  const visibleLogs = logs.filter(isImportantLog).slice(-100);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  return (
    <div className="terminal-container">
      <div className="terminal-header">{getText(language, "logsTitle")}</div>
      <div className="terminal-body">
        {visibleLogs.length === 0 ? (
          <div className="empty-log">{getText(language, "waitingLogs")}</div>
        ) : (
          visibleLogs.map((log, i) => (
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

import React from "react";
import { formatDateTime, getText } from "../i18n";

export function StatusCard({ currentStatus, isRunning, language }) {
  const getStatusClass = () => {
    if (currentStatus.type === "SUCCESS") return "status-success";
    if (currentStatus.type === "ERROR") return "status-error";
    if (currentStatus.type === "WARNING") return "status-warning";
    if (isRunning) return "status-running";
    return "status-idle";
  };

  return (
    <div className={`status-card ${getStatusClass()}`}>
      <div className="status-header">
        <span>{getText(language, "systemStatus")}</span>
        <span className="status-time">
          {currentStatus.timestamp
            ? formatDateTime(currentStatus.timestamp, language)
            : "--:--:--"}
        </span>
      </div>
      <div className="status-message">
        {currentStatus.text || getText(language, "waiting")}
      </div>
      {(currentStatus.cycle || currentStatus.nextCheckAt) && (
        <div className="status-details">
          {currentStatus.cycle && (
            <span>
              {getText(language, "cycle")}: {currentStatus.cycle}
            </span>
          )}
          {currentStatus.nextCheckAt && (
            <span>
              {getText(language, "nextCheck")}:{" "}
              {formatDateTime(currentStatus.nextCheckAt, language)}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

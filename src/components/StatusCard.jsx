import React from "react";

export function StatusCard({ currentStatus, isRunning }) {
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
        <span>STATUS DO SISTEMA</span>
        <span className="status-time">
          {currentStatus.timestamp || "--:--:--"}
        </span>
      </div>
      <div className="status-message">
        {currentStatus.text || "Aguardando início..."}
      </div>
    </div>
  );
}

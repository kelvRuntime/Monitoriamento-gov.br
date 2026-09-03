import React from "react";

export function Header({ isRunning }) {
  return (
    <header className="app-header">
      <div className="brand">
        <h1>e-Consular Monitor</h1>
        <p>Painel Automatizado de Agendamento</p>
      </div>
      <div className="status-badge">
        <span className={`status-dot ${isRunning ? "active" : ""}`}></span>
        <span>{isRunning ? "Ativo" : "Parado"}</span>
      </div>
    </header>
  );
}

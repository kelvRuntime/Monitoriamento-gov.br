import React from "react";

export function AlarmBanner({ active, onStopAlarm }) {
  if (!active) return null;

  return (
    <div className="alarm-banner">
      <div className="alarm-info">
        <span className="alarm-icon">🚨</span>
        <div>
          <h3>HORÁRIO DISPONÍVEL!</h3>
          <p>Sua vaga foi encontrada. Finalize o agendamento no e-Consular!</p>
        </div>
      </div>
      <button className="btn btn-warning" onClick={onStopAlarm}>
        Já Recebi o Agendamento (Parar Alarme)
      </button>
    </div>
  );
}

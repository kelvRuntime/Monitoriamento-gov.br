import React from "react";
import { getText } from "../i18n";

export function AlarmBanner({ active, onStopAlarm, language }) {
  if (!active) return null;

  return (
    <div className="alarm-banner">
      <div className="alarm-info">
        <span className="alarm-icon">🚨</span>
        <div>
          <h3>{getText(language, "alarmTitle")}</h3>
          <p>{getText(language, "alarmText")}</p>
        </div>
      </div>
      <button className="btn btn-warning" onClick={onStopAlarm}>
        {getText(language, "stopAlarm")}
      </button>
    </div>
  );
}

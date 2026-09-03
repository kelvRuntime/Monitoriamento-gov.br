import React from "react";
import { IDIOMAS, getText } from "../i18n";

export function Header({ isRunning, language, onLanguageChange }) {
  const idiomaAtual = IDIOMAS.find((idioma) => idioma.code === language);

  return (
    <header className="app-header">
      <div className="brand">
        <h1>e-Consular Monitor</h1>
        <p>{getText(language, "subtitle")}</p>
      </div>
      <div className="header-controls">
        <label className="language-picker">
          <span aria-hidden="true">🌐</span>
          <span className="visually-hidden">
            {getText(language, "language")}
          </span>
          <select
            aria-label={getText(language, "language")}
            value={language}
            onChange={(event) => onLanguageChange(event.target.value)}
          >
            {IDIOMAS.map((idioma) => (
              <option key={idioma.code} value={idioma.code}>
                {idioma.flag} {idioma.label}
              </option>
            ))}
          </select>
        </label>
        <div className="status-badge">
          <span className={`status-dot ${isRunning ? "active" : ""}`}></span>
          <span>
            {isRunning
              ? getText(language, "active")
              : getText(language, "stopped")}
          </span>
        </div>
      </div>
    </header>
  );
}

import React, { useState } from "react";
import { getText } from "../i18n";

export function ConfigForm({ isRunning, onStart, onStop, language }) {
  const [formData, setFormData] = useState({
    email: "",
    senha: "",
    urlProcesso: "",
    intervaloMinutos: 4,
    headless: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onStart(formData);
  };

  return (
    <form className="config-form" onSubmit={handleSubmit} autoComplete="off">
      <div className="form-grid">
        <div className="field">
          <label>{getText(language, "email")}</label>
          <input
            type="email"
            name="email"
            autoComplete="off"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="field">
          <label>{getText(language, "password")}</label>
          <input
            type="password"
            name="senha"
            autoComplete="new-password"
            value={formData.senha}
            onChange={handleChange}
            required
          />
        </div>

        <div className="field full-width">
          <label>{getText(language, "processUrl")}</label>
          <input
            type="text"
            name="urlProcesso"
            value={formData.urlProcesso}
            onChange={handleChange}
            required
          />
        </div>

        <div className="field">
          <label>{getText(language, "interval")}</label>
          <input
            type="number"
            name="intervaloMinutos"
            min="1"
            inputMode="numeric"
            value={formData.intervaloMinutos}
            onChange={handleChange}
            required
          />
        </div>

        <div className="field checkbox-field">
          <label>
            <input
              type="checkbox"
              name="headless"
              checked={formData.headless}
              onChange={handleChange}
            />
            {getText(language, "hiddenMode")}
          </label>
        </div>
      </div>

      <div className="actions">
        <button type="submit" className="btn btn-primary" disabled={isRunning}>
          {getText(language, "start")}
        </button>
        <button
          type="button"
          className="btn btn-danger"
          onClick={onStop}
          disabled={!isRunning}
        >
          {getText(language, "stop")}
        </button>
      </div>
    </form>
  );
}

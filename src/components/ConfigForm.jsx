import React, { useState } from "react";

export function ConfigForm({ isRunning, onStart, onStop }) {
  const [formData, setFormData] = useState({
    email: "Redvilangela83@gmail.com",
    senha: "Angela1997",
    urlProcesso:
      "https://ec-portoprincipe.itamaraty.gov.br/process?id=6a729295501add00133a7a3c",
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
    <form className="config-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <div className="field">
          <label>E-mail</label>
          <input
            type="email"
            name="email"
            autoComplete="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="field">
          <label>Senha</label>
          <input
            type="password"
            name="senha"
            autoComplete="current-password"
            value={formData.senha}
            onChange={handleChange}
            required
          />
        </div>

        <div className="field full-width">
          <label>URL / ID do Processo</label>
          <input
            type="text"
            name="urlProcesso"
            value={formData.urlProcesso}
            onChange={handleChange}
            required
          />
        </div>

        <div className="field">
          <label>Intervalo (Minutos)</label>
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
            Modo Oculto (Headless)
          </label>
        </div>
      </div>

      <div className="actions">
        <button type="submit" className="btn btn-primary" disabled={isRunning}>
          Iniciar
        </button>
        <button
          type="button"
          className="btn btn-danger"
          onClick={onStop}
          disabled={!isRunning}
        >
          Parar
        </button>
      </div>
    </form>
  );
}

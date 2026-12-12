import assert from "node:assert/strict";
import test from "node:test";
import { isImportantLog, translateLog, translateStatus } from "./i18n.js";

test("traduz status operacionais e permite trocar de idioma sem perder o original", () => {
  const status = {
    text: "Sem horários no momento. Próxima checagem no próximo horário de troca.",
    type: "INFO",
  };
  const originalText = status.text;

  assert.match(translateStatus(status, "fr").text, /Aucun créneau/);
  assert.match(translateStatus(status, "en").text, /No appointments/);
  assert.equal(status.text, originalText);
});

test("traduz o status quando uma combinação recusada é ignorada", () => {
  const status = {
    text: "A mesma opção já foi recusada. Próxima verificação programada.",
    type: "INFO",
  };

  assert.match(translateStatus(status, "fr").text, /La même option/);
  assert.match(translateStatus(status, "en").text, /The same option/);
});

test("traduz o motivo de uma rechecagem e mantém o log importante visível", () => {
  const log =
    "[2026-12-12T10:00:00.000Z] O site recusou o horário como indisponível; rechecando a disponibilidade uma vez agora.";

  assert.equal(isImportantLog(log), true);
  assert.match(translateLog(log, "fr"), /Le site a refusé le créneau/);
  assert.match(translateLog(log, "en"), /The site rejected the time/);
});

test("traduz os detalhes dinâmicos dos ciclos e preserva as opções selecionadas", () => {
  const log = "[2026-12-12T10:00:00.000Z] Opção 2 selecionada: 14h00";

  assert.match(translateLog(log, "fr"), /Option 2 sélectionnée: 14h00/);
  assert.match(translateLog(log, "en"), /Option 2 selected: 14h00/);
});

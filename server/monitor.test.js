import assert from "node:assert/strict";
import test from "node:test";
import {
  calcularProximaVerificacao,
  calcularProximoHorarioTroca,
  escolherIndiceHorario,
  paginaIndicaConfirmacao,
  textoIndicaBotaoAgendamento,
  textoIndicaConfirmacaoAgendamento,
} from "./monitor.js";

test("reconhece os botões afirmativos do modal de agendamento", () => {
  assert.equal(textoIndicaConfirmacaoAgendamento("Sim"), true);
  assert.equal(textoIndicaConfirmacaoAgendamento("Oui"), true);
  assert.equal(textoIndicaConfirmacaoAgendamento("Yes"), true);
});

test("reconhece os botões de abertura em português e francês", () => {
  assert.equal(textoIndicaBotaoAgendamento("Agendar"), true);
  assert.equal(textoIndicaBotaoAgendamento("Prendre un rendez-vous"), true);
});

test("reconhece a mensagem final real do agendamento", () => {
  assert.equal(
    paginaIndicaConfirmacao(
      "Seu serviço consular está agendado para 05/11/2026, no local de atendimento.",
    ),
    true,
  );
  assert.equal(
    paginaIndicaConfirmacao("Votre rendez-vous est fixé le 05/11/2026."),
    true,
  );
});

test("calcula o próximo horário :30 dentro da hora", () => {
  const agora = new Date("2026-09-05T22:10:15.000Z");

  assert.equal(
    calcularProximoHorarioTroca(agora).toISOString(),
    "2026-09-05T22:30:00.000Z",
  );
});

test("calcula a próxima hora quando já passou de :30", () => {
  const agora = new Date("2026-09-05T22:45:15.000Z");

  assert.equal(
    calcularProximoHorarioTroca(agora).toISOString(),
    "2026-09-05T23:00:00.000Z",
  );
});

test("calcula corretamente a troca depois da meia-noite", () => {
  const agora = new Date("2026-09-05T23:45:15.000Z");

  assert.equal(
    calcularProximoHorarioTroca(agora).toISOString(),
    "2026-09-06T00:00:00.000Z",
  );
});

test("prioriza o próximo horário de troca quando ele chega antes do intervalo", () => {
  const agora = new Date("2026-09-05T21:58:00.000Z");

  assert.equal(
    calcularProximaVerificacao(agora, 10).toISOString(),
    "2026-09-05T22:00:00.000Z",
  );
});

test("mantém o intervalo configurado quando ele chega antes da troca", () => {
  const agora = new Date("2026-09-05T22:00:00.000Z");

  assert.equal(
    calcularProximaVerificacao(agora, 2).toISOString(),
    "2026-09-05T22:02:00.000Z",
  );
});

test("ignora a primeira opção quando há mais de um horário", () => {
  assert.equal(escolherIndiceHorario(3, 0), 1);
  assert.equal(escolherIndiceHorario(3, 0.99), 2);
});

test("usa a única opção disponível quando só existe uma", () => {
  assert.equal(escolherIndiceHorario(1, 0.99), 0);
  assert.equal(escolherIndiceHorario(0, 0.99), 0);
});

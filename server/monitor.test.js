import assert from "node:assert/strict";
import test from "node:test";
import {
  calcularProximaVerificacao,
  calcularProximoHorarioTroca,
  calcularEsperaAteRechecagem,
  estaNaJanelaDeTroca,
  escolherIndiceHorario,
  MonitorService,
  paginaIndicaConfirmacao,
  paginaIndicaHorarioIndisponivel,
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

test("reconhece a resposta explícita de horário indisponível", () => {
  assert.equal(
    paginaIndicaHorarioIndisponivel(
      "https://ec-portoprincipe.itamaraty.gov.br/process?id=123&unavailable=1",
    ),
    true,
  );
  assert.equal(
    paginaIndicaHorarioIndisponivel(
      "https://ec-portoprincipe.itamaraty.gov.br/process?id=123&unavailable=0",
    ),
    false,
  );
  assert.equal(paginaIndicaHorarioIndisponivel("invalid-url"), false);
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

test("mantém o ciclo de quatro minutos sem pular as trocas durante uma hora", () => {
  const fim = new Date("2026-09-05T23:00:00.000Z");
  let agora = new Date("2026-09-05T21:58:00.000Z");
  const verificacoes = [];

  while (agora <= fim) {
    verificacoes.push(agora.toISOString());
    const fimDaVerificacao = new Date(agora.getTime() + 1000);
    agora = calcularProximaVerificacao(fimDaVerificacao, 4);
  }

  assert.ok(verificacoes.includes("2026-09-05T22:00:00.000Z"));
  assert.ok(verificacoes.includes("2026-09-05T22:30:00.000Z"));
  assert.ok(verificacoes.includes("2026-09-05T23:00:00.000Z"));
});

test("ativa a rechecagem apenas nos primeiros dez segundos das viradas", () => {
  assert.equal(estaNaJanelaDeTroca(new Date(2026, 8, 5, 22, 0, 0)), true);
  assert.equal(estaNaJanelaDeTroca(new Date(2026, 8, 5, 22, 30, 10)), true);
  assert.equal(estaNaJanelaDeTroca(new Date(2026, 8, 5, 22, 30, 11)), false);
  assert.equal(estaNaJanelaDeTroca(new Date(2026, 8, 5, 22, 4, 0)), false);
});

test("agenda a rechecagem para os 5 segundos da virada", () => {
  assert.equal(
    calcularEsperaAteRechecagem(new Date(2026, 8, 5, 22, 0, 0)),
    5000,
  );
  assert.equal(
    calcularEsperaAteRechecagem(new Date(2026, 8, 5, 22, 0, 2, 500)),
    2500,
  );
  assert.equal(
    calcularEsperaAteRechecagem(new Date(2026, 8, 5, 22, 0, 5)),
    0,
  );
  assert.equal(
    calcularEsperaAteRechecagem(new Date(2026, 8, 5, 22, 4, 0)),
    null,
  );
});

test("faz somente uma rechecagem na virada quando não encontra horários", async () => {
  const esperas = [];
  const chamadas = [];
  const monitor = new MonitorService(() => {}, () => {}, () => {});
  monitor.running = true;
  monitor.ciclo = 1;
  monitor.esperar = async (ms) => esperas.push(ms);
  monitor.checarHorarios = async (...args) => {
    chamadas.push(args);
    return false;
  };

  const resultado = await monitor.checarComRechecagemNaVirada(
    {},
    "https://example.test/process",
    "email",
    "senha",
    "https://example.test/login",
    new Date(2026, 8, 5, 22, 0, 0),
  );

  assert.equal(resultado, false);
  assert.equal(chamadas.length, 2);
  assert.deepEqual(esperas, [5000]);
});

test("reverifica imediatamente uma recusa explícita e continua monitorando", async () => {
  const monitor = new MonitorService(() => {}, () => {}, () => {});
  let rechecagens = 0;
  let esperouProximoCiclo = false;
  monitor.iniciarNavegador = async () => {};
  monitor.checarComRechecagemNaVirada = async () => ({
    clicked: true,
    confirmed: false,
    retryable: true,
  });
  monitor.checarHorarios = async () => {
    rechecagens += 1;
    return false;
  };
  monitor.esperarProximaVerificacao = async () => {
    esperouProximoCiclo = true;
    monitor.running = false;
  };
  monitor.stop = async () => {};

  await monitor.start({
    email: "test@example.com",
    senha: "password",
    urlProcesso: "https://example.test/process",
    intervaloMinutos: 4,
  });

  assert.equal(rechecagens, 1);
  assert.equal(esperouProximoCiclo, true);
  assert.equal(monitor.reviewRequired, false);
});

test("escolhe outra data e outro horário após a rejeição", async () => {
  const monitor = new MonitorService(() => {}, () => {}, () => {});
  const valoresPorSelect = [[], []];
  const opcoesPorSelect = [
    [
      { value: "date-1", text: "10/02/2027" },
      { value: "date-2", text: "11/02/2027" },
    ],
    [
      { value: "time-1", text: "14h00" },
      { value: "time-2", text: "15h00" },
    ],
  ];
  const selects = {
    count: async () => opcoesPorSelect.length,
    nth(index) {
      return {
        locator: () => ({
          count: async () => opcoesPorSelect[index].length,
          nth(optionIndex) {
            const option = opcoesPorSelect[index][optionIndex];
            return {
              getAttribute: async (name) =>
                name === "value" ? option.value : null,
              innerText: async () => option.text,
            };
          },
        }),
        selectOption: async (value) => {
          valoresPorSelect[index].push(value);
        },
      };
    },
  };
  const page = {
    locator: () => selects,
    waitForTimeout: async () => {},
  };

  await monitor.selecionarHorario(page);
  const primeiraSelecao = monitor.ultimaSelecao;
  await monitor.selecionarHorario(page, true);

  assert.notDeepEqual(monitor.ultimaSelecao, primeiraSelecao);
  assert.notEqual(valoresPorSelect[0][0], valoresPorSelect[0][1]);
  assert.notEqual(valoresPorSelect[1][0], valoresPorSelect[1][1]);
});

test("não permite reenviar a mesma combinação se não houver alternativa", async () => {
  const monitor = new MonitorService(() => {}, () => {}, () => {});
  let selecoesDOM = 0;
  const option = {
    getAttribute: async (name) => (name === "value" ? "date-1" : null),
    innerText: async () => "10/02/2027",
  };
  const select = {
    locator: () => ({
      count: async () => 1,
      nth: () => option,
    }),
    selectOption: async () => {
      selecoesDOM += 1;
    },
  };
  const page = {
    locator: () => ({
      count: async () => 1,
      nth: () => select,
    }),
    waitForTimeout: async () => {},
  };

  await monitor.selecionarHorario(page);
  const repeticao = await monitor.selecionarHorario(page, true);

  assert.equal(repeticao, 0);
  assert.equal(monitor.selecaoJaRecusada, true);
  assert.equal(selecoesDOM, 2);
});

test("não reinicia o navegador se o monitor foi parado durante um erro", async () => {
  const monitor = new MonitorService(() => {}, () => {}, () => {});
  let inicializacoes = 0;
  monitor.iniciarNavegador = async () => {
    inicializacoes += 1;
  };
  monitor.checarComRechecagemNaVirada = async () => {
    monitor.running = false;
    throw new Error("aborted");
  };
  monitor.stop = async () => {};

  await monitor.start({
    email: "test@example.com",
    senha: "password",
    urlProcesso: "https://example.test/process",
    intervaloMinutos: 4,
  });

  assert.equal(inicializacoes, 1);
});

test("ignora a primeira opção quando há mais de um horário", () => {
  assert.equal(escolherIndiceHorario(3, 0), 1);
  assert.equal(escolherIndiceHorario(3, 0.99), 2);
});

test("usa a única opção disponível quando só existe uma", () => {
  assert.equal(escolherIndiceHorario(1, 0.99), 0);
  assert.equal(escolherIndiceHorario(0, 0.99), 0);
});

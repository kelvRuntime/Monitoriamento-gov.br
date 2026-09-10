import { chromium } from "playwright";

const TEXTOS_SEM_HORARIO = [
  "Não há horários disponíveis no momento. Tente novamente mais tarde!",
  "Il n'y a plus de créneaux disponibles. Réessayez plus tard!",
  "No appointments are available at this time. Please try again later!",
  "No time slots available",
];

const TEXTOS_DISPONIBILIDADE = [
  "horário disponível",
  "horários disponíveis",
  "créneau disponible",
  "créneaux disponibles",
  "available appointment",
  "available time slot",
];

const TEXTO_BOTAO_ABRIR_AGENDAMENTO =
  /agendar|prendre\s+un\s+r[ée]ndez-vous|book(?:\s+appointment)?|make\s+an\s+appointment/i;
const TEXTO_BOTAO_CONFIRMAR = /^\s*(sim|oui|yes)\s*$/i;

const TEXTO_CONFIRMACAO =
  /agendamento (realizado|confirmado|conclu[ií]do)|serviço consular está agendado|r[ée]servation (confirm[ée]e|r[ée]alis[ée]e)|rendez-vous est fixé|appointment (confirmed|booked|scheduled)|booking (confirmed|completed)|successfully (booked|scheduled)|sucesso|success/i;

const TEXTO_ERRO_AGENDAMENTO =
  /erro|error|falha|failed|imposs[ií]vel|impossible|n[ãa]o foi poss[ií]vel|not available|indispon[ií]vel/i;

const TEMPO_MAXIMO_CARREGAMENTO_DISPONIBILIDADE = 3000;

export function textoIndicaBotaoAgendamento(texto) {
  return TEXTO_BOTAO_ABRIR_AGENDAMENTO.test(texto);
}

export function textoIndicaConfirmacaoAgendamento(texto) {
  return TEXTO_BOTAO_CONFIRMAR.test(texto);
}

export function paginaIndicaConfirmacao(texto, url = "") {
  return (
    TEXTO_CONFIRMACAO.test(texto) ||
    /\/((confirmation|confirmed|success|sucesso|confirmation-de-rendez-vous))\b/i.test(
      url,
    )
  );
}

export function calcularProximoHorarioTroca(agora = new Date()) {
  const proximo = new Date(agora);
  proximo.setSeconds(0, 0);
  const minutosAteTroca = proximo.getMinutes() < 30 ? 30 : 60;
  proximo.setMinutes(minutosAteTroca, 0, 0);
  return proximo;
}

export function calcularProximaVerificacao(agora, intervaloMinutos) {
  const proximaPorIntervalo = new Date(
    agora.getTime() + intervaloMinutos * 60 * 1000,
  );
  const proximaTroca = calcularProximoHorarioTroca(agora);
  return proximaPorIntervalo < proximaTroca
    ? proximaPorIntervalo
    : proximaTroca;
}

export function escolherIndiceHorario(quantidadeOpcoes, aleatorio = Math.random()) {
  if (quantidadeOpcoes <= 1) return 0;
  return 1 + Math.floor(aleatorio * (quantidadeOpcoes - 1));
}

export class MonitorService {
  constructor(emitStatus, emitLog, onVagaEncontrada) {
    this.emitStatus = emitStatus;
    this.emitLog = emitLog;
    this.onVagaEncontrada = onVagaEncontrada;
    this.running = false;
    this.browser = null;
    this.waitTimer = null;
    this.waitResolver = null;
    this.stopNotified = false;
    this.slotFound = false;
    this.reviewRequired = false;
    this.ciclo = 0;
    this.context = null;
    this.page = null;
  }

  async esperar(ms) {
    return new Promise((resolve) => {
      this.waitResolver = resolve;
      this.waitTimer = setTimeout(() => {
        this.waitTimer = null;
        this.waitResolver = null;
        resolve();
      }, ms);
    });
  }

  async esperarProximaVerificacao(intervaloMinutos) {
    const proximoHorario = calcularProximaVerificacao(
      new Date(),
      intervaloMinutos,
    );
    const espera = proximoHorario.getTime() - Date.now();
    this.emitStatus({
      text: `Próxima checagem às ${proximoHorario.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      })}.`,
      type: "INFO",
      nextCheckAt: proximoHorario.toISOString(),
    });
    await this.esperar(Math.max(0, espera));
  }

  async iniciarNavegador(email, senha, urlLogin) {
    if (this.browser) {
      await this.browser.close().catch(() => {});
      this.browser = null;
    }

    this.emitLog("Iniciando uma nova sessão do Chromium...");
    this.browser = await chromium.launch({
      headless:
        process.env.PLAYWRIGHT_HEADLESS === "true"
          ? true
          : (this.headless ?? true),
    });
    this.browser.on("disconnected", () => {
      this.emitLog("Chromium foi desconectado; recuperação será tentada.");
    });

    this.context = await this.browser.newContext();
    this.page = await this.context.newPage();
    this.page.on("close", () => {
      this.emitLog("Página do Chromium foi fechada inesperadamente.");
    });
    this.page.on("pageerror", (error) =>
      this.emitLog(`Erro JavaScript na página: ${error.message}`),
    );
    this.page.on("requestfailed", (request) =>
      this.emitLog(
        `Requisição falhou: ${request.method()} ${request.url()} (${request.failure()?.errorText || "erro desconhecido"})`,
      ),
    );

    await this.fazerLogin(this.page, email, senha, urlLogin);
  }

  async fazerLogin(page, email, senha, urlLogin) {
    this.emitStatus({ text: "Efetuando login no e-Consular...", type: "INFO" });
    this.emitLog("Navegando para a página de login...");

    await page.goto(urlLogin, { waitUntil: "domcontentloaded" });
    this.emitLog(`Página de login carregada: ${page.url()}`);
    await page.waitForSelector('input[name="email"]', { timeout: 20000 });
    await page.fill('input[name="email"]', email);
    await page.fill('input[name="pass"]', senha);

    await page
      .getByRole("button", { name: /Entrar|Se connecter|Connexion/i })
      .click();
    this.emitStatus({ text: "Aguardando validação do login...", type: "INFO" });
    await this.esperar(3000);
    this.emitLog(`Após login: ${page.url()} | título: ${await page.title()}`);

    if (process.env.PLAYWRIGHT_DEBUG_SCREENSHOT === "true") {
      await page.screenshot({
        path: "/tmp/econsular-login.png",
        fullPage: true,
      });
      this.emitLog(
        "Screenshot de diagnóstico salvo em /tmp/econsular-login.png.",
      );
    }
  }

  async checarHorarios(page, urlAgendamento, email, senha, urlLogin) {
    this.emitStatus({
      text: "Verificando horários no sistema...",
      type: "INFO",
    });
    await page.goto(urlAgendamento, { waitUntil: "domcontentloaded" });
    await this.aguardarResultadoDaPagina(page);
    this.emitLog(`Página de agendamento: ${page.url()}`);

    if (page.url().includes("/login")) {
      this.emitStatus({
        text: "Sessão expirada. Efetuando login novamente...",
        type: "WARNING",
      });
      await this.fazerLogin(page, email, senha, urlLogin);
      await page.goto(urlAgendamento, { waitUntil: "domcontentloaded" });
      await this.aguardarResultadoDaPagina(page);
    }

    const textPagina = await page.innerText("body");
    const semHorario = TEXTOS_SEM_HORARIO.some((texto) =>
      textPagina.toLocaleLowerCase().includes(texto.toLocaleLowerCase()),
    );
    if (semHorario) {
      this.emitLog("Página confirmou que não há horários disponíveis.");
      return false;
    }

    const temTextoDisponivel = TEXTOS_DISPONIBILIDADE.some((texto) =>
      textPagina.toLocaleLowerCase().includes(texto),
    );
    const selectsVisiveis = page.locator("select:visible");
    const quantidadeSelects = await selectsVisiveis.count();
    const temOpcaoDisponivel = await this.temOpcaoSelecionavel(selectsVisiveis);

    if (!temTextoDisponivel && !temOpcaoDisponivel) {
      this.emitLog(
        "A página não confirmou disponibilidade nem exibiu selects de horário.",
      );
      return false;
    }

    this.emitLog(
      `Disponibilidade detectada (${quantidadeSelects} select(s) visível(is)).`,
    );
    const selecionados = await this.selecionarHorario(page);
    if (selecionados === 0) {
      this.emitLog(
        "Disponibilidade indicada, mas nenhum horário selecionável foi encontrado; nenhum agendamento foi enviado.",
      );
      return false;
    }

    const resultado = await this.confirmarAgendamento(page);
    return { detected: true, ...resultado };
  }

  async aguardarResultadoDaPagina(page) {
    await page
      .waitForFunction(
        () => {
          const texto = document.body?.innerText?.toLocaleLowerCase() || "";
          const semHorario =
            texto.includes("não há horários disponíveis") ||
            texto.includes("no time slots available") ||
            texto.includes("no appointments are available") ||
            texto.includes("il n'y a plus de créneaux disponibles");
          const selectComOpcao = [...document.querySelectorAll("select")].some(
            (select) =>
              select.getClientRects().length > 0 &&
              [...select.options].some(
                (option) =>
                  option.value &&
                  option.textContent?.trim() &&
                  !/selecion|select|escolh|chois|choose/i.test(
                    option.textContent,
                  ),
              ),
          );
          return semHorario || selectComOpcao;
        },
        { timeout: TEMPO_MAXIMO_CARREGAMENTO_DISPONIBILIDADE },
      )
      .catch(() => {});
  }

  async temOpcaoSelecionavel(selects) {
    for (let index = 0; index < (await selects.count()); index += 1) {
      const options = selects.nth(index).locator("option");
      for (
        let optionIndex = 0;
        optionIndex < (await options.count());
        optionIndex += 1
      ) {
        const option = options.nth(optionIndex);
        const value = await option.getAttribute("value");
        const text = (await option.innerText()).trim();
        if (
          value &&
          text &&
          !/selecion|select|escolh|chois|choose/i.test(text)
        ) {
          return true;
        }
      }
    }
    return false;
  }

  async selecionarHorario(page) {
    const selects = page.locator("select:visible");
    let selecionados = 0;

    for (let index = 0; index < (await selects.count()); index += 1) {
      const select = selects.nth(index);
      const options = select.locator("option");
      const opcoesSelecionaveis = [];

      for (
        let optionIndex = 0;
        optionIndex < (await options.count());
        optionIndex += 1
      ) {
        const option = options.nth(optionIndex);
        const value = await option.getAttribute("value");
        const text = (await option.innerText()).trim();
        if (
          value &&
          text &&
          !/selecion|select|escolh|chois|choose/i.test(text)
        ) {
          opcoesSelecionaveis.push({ value, text });
        }
      }

      if (opcoesSelecionaveis.length > 0) {
        const valorSelecionavel =
          opcoesSelecionaveis[
            escolherIndiceHorario(opcoesSelecionaveis.length)
          ];
        await select.selectOption(valorSelecionavel.value);
        selecionados += 1;
        this.emitLog(
          `Opção ${selecionados} selecionada: ${valorSelecionavel.text}`,
        );
        await page.waitForTimeout(150);
      }
    }

    if (selecionados === 0) {
      this.emitLog("Nenhuma opção selecionável foi encontrada no calendário.");
    }

    return selecionados;
  }

  async confirmarAgendamento(page) {
    const botoes = page.locator(
      'button:visible, input[type="submit"]:visible, input[type="button"]:visible, [role="button"]:visible',
    );
    let botaoAbrir = null;
    let textoBotaoAbrir = "";

    for (let index = 0; index < (await botoes.count()); index += 1) {
      const botao = botoes.nth(index);
      if (!(await botao.isEnabled())) continue;
      const texto = [
        await botao.innerText().catch(() => ""),
        await botao.getAttribute("value"),
        await botao.getAttribute("aria-label"),
        await botao.getAttribute("title"),
      ]
        .filter(Boolean)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
      if (textoIndicaBotaoAgendamento(texto)) {
        botaoAbrir = botao;
        textoBotaoAbrir = texto;
        break;
      }
    }

    if (!botaoAbrir) {
      this.emitLog(
        "Horário detectado, mas o botão para abrir a confirmação não foi encontrado.",
      );
      return { clicked: false, confirmed: false };
    }

    this.emitLog(`Botão de agendamento clicado: ${textoBotaoAbrir}`);
    await botaoAbrir.click();
    await page
      .waitForSelector('.modal.show, [role="dialog"]:visible', {
        timeout: 3000,
      })
      .catch(() => {});

    const modal = page.locator('.modal.show, [role="dialog"]:visible').last();
    if (!(await modal.count())) {
      this.emitLog(
        "O botão de agendamento foi clicado, mas o modal não abriu.",
      );
      return { clicked: false, confirmed: false };
    }

    const botoesModal = modal.locator(
      'button:visible, input[type="submit"]:visible, input[type="button"]:visible',
    );
    for (let index = 0; index < (await botoesModal.count()); index += 1) {
      const botao = botoesModal.nth(index);
      if (!(await botao.isEnabled())) continue;
      const texto = [
        await botao.innerText().catch(() => ""),
        await botao.getAttribute("value"),
        await botao.getAttribute("aria-label"),
      ]
        .filter(Boolean)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
      if (!textoIndicaConfirmacaoAgendamento(texto)) continue;

      this.emitLog(`Confirmação do agendamento clicada: ${texto}`);
      await Promise.all([
        page
          .waitForLoadState("domcontentloaded", { timeout: 10000 })
          .catch(() => {}),
        botao.click(),
      ]);
      await page
        .waitForFunction(
          () =>
            /agendamento|rendez-vous|appointment|booking|sucesso|success|erro|error|falha|failed|indisponível|not available/i.test(
              document.body?.innerText || "",
            ),
          { timeout: 5000 },
        )
        .catch(() => {});

      const resultado = await this.verificarConfirmacao(page);
      if (resultado.confirmed) {
        this.emitStatus({
          text: "✅ AGENDAMENTO CONFIRMADO COM SUCESSO!",
          type: "SUCCESS",
        });
        this.emitLog(`AGENDAMENTO CONFIRMADO. Página final: ${page.url()}`);
      } else {
        this.emitStatus({
          text: "⚠️ AÇÃO ENVIADA, MAS A CONFIRMAÇÃO NÃO FOI COMPROVADA.",
          type: "WARNING",
        });
        this.emitLog(
          `Confirmação não comprovada após o clique. Página atual: ${page.url()}`,
        );
      }
      return { clicked: true, ...resultado };
    }

    this.emitLog(
      "Modal de agendamento aberto, mas o botão afirmativo não foi encontrado.",
    );
    return { clicked: false, confirmed: false };
  }

  async verificarConfirmacao(page) {
    const textoPagina = (await page.innerText("body")).trim();
    const confirmado = paginaIndicaConfirmacao(textoPagina, page.url());

    if (confirmado) return { confirmed: true };

    if (TEXTO_ERRO_AGENDAMENTO.test(textoPagina)) {
      this.emitLog(
        "A página retornou uma mensagem de erro após o agendamento.",
      );
    } else {
      this.emitLog(
        "A página não exibiu uma mensagem conhecida de confirmação.",
      );
    }
    return { confirmed: false };
  }

  async start(config) {
    const { email, senha, urlProcesso, intervaloMinutos, headless } = config;
    const urlLogin = "https://ec-portoprincipe.itamaraty.gov.br/login";
    const intervalo = Number(intervaloMinutos);

    if (!Number.isFinite(intervalo) || intervalo < 1) {
      this.emitStatus({
        text: "Intervalo inválido. Use pelo menos 1 minuto.",
        type: "ERROR",
      });
      return;
    }

    this.running = true;
    this.stopNotified = false;
    this.slotFound = false;
    this.reviewRequired = false;
    this.ciclo = 0;
    this.headless = headless;
    this.emitStatus({ text: "Iniciando o navegador...", type: "INFO" });
    this.emitLog(
      `Monitor configurado para checar a cada ${intervaloMinutos} minuto(s), priorizando os horários de troca :00 e :30.`,
    );

    try {
      await this.iniciarNavegador(email, senha, urlLogin);

      while (this.running) {
        let resultado = { detected: false, confirmed: false };
        let houveErro = false;
        this.ciclo += 1;
        this.emitLog(`Iniciando ciclo ${this.ciclo} de verificação.`);

        try {
          resultado = await this.checarHorarios(
            this.page,
            urlProcesso,
            email,
            senha,
            urlLogin,
          );
        } catch (err) {
          houveErro = true;
          this.emitLog(`Erro durante a verificação: ${err.message}`);
          this.emitStatus({
            text: "Falha de conexão na verificação. Tentando no próximo ciclo.",
            type: "ERROR",
          });
          if (!this.browser?.isConnected() || this.page?.isClosed()) {
            await this.iniciarNavegador(email, senha, urlLogin);
          }
        }

        if (resultado.confirmed) {
          this.emitLog("Vaga liberada detectada no sistema.");
          this.slotFound = true;
          this.onVagaEncontrada();
          break;
        } else if (resultado.clicked) {
          this.reviewRequired = true;
          this.emitStatus({
            text: "Ação enviada, mas o agendamento precisa de conferência manual.",
            type: "WARNING",
            cycle: this.ciclo,
          });
          this.emitLog(
            "Monitoramento pausado para evitar uma segunda tentativa automática sem confirmação.",
          );
          break;
        } else {
          const proximaVerificacao = calcularProximaVerificacao(
            new Date(),
            intervalo,
          );
          this.emitStatus({
            text: houveErro
              ? "Erro temporário. Nova tentativa no próximo horário de troca."
              : "Sem horários no momento. Próxima checagem no próximo horário de troca.",
            type: houveErro ? "ERROR" : "INFO",
            cycle: this.ciclo,
            nextCheckAt: proximaVerificacao.toISOString(),
          });
          this.emitLog(
            houveErro
              ? `Ciclo ${this.ciclo} terminou com erro; próxima tentativa agendada.`
              : `Ciclo ${this.ciclo} concluído; sem horários disponíveis.`,
          );
          await this.esperarProximaVerificacao(intervalo);
        }
      }
    } catch (error) {
      this.emitStatus({
        text: `Erro no monitor: ${error.message}`,
        type: "ERROR",
      });
    } finally {
      await this.stop({
        closeBrowser: !this.slotFound && !this.reviewRequired,
      });
    }
  }

  async stop({ closeBrowser = true } = {}) {
    this.running = false;
    if (this.waitTimer) {
      clearTimeout(this.waitTimer);
      this.waitTimer = null;
      this.waitResolver?.();
      this.waitResolver = null;
    }

    if (closeBrowser && this.browser) {
      const browser = this.browser;
      this.browser = null;
      this.page = null;
      this.context = null;
      await browser.close();
    }

    if (this.stopNotified) return;
    this.stopNotified = true;
    this.emitStatus({
      text: this.slotFound
        ? "Vaga encontrada. Navegador mantido aberto para conferência."
        : this.reviewRequired
          ? "Ação enviada. Navegador mantido aberto para conferência."
          : "Monitoramento parado.",
      type: this.slotFound || this.reviewRequired ? "SUCCESS" : "INFO",
    });
    this.emitLog(
      this.slotFound
        ? "Monitoramento encerrado; navegador mantido aberto."
        : this.reviewRequired
          ? "Monitoramento pausado; navegador mantido aberto para conferência."
          : "Navegador de automação encerrado.",
    );
  }
}

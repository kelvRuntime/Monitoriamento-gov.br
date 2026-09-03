import { chromium } from "playwright";

const TEXTOS_SEM_HORARIO = [
  "Não há horários disponíveis no momento. Tente novamente mais tarde!",
  "Il n'y a plus de créneaux disponibles. Réessayez plus tard!",
];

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
    await this.esperar(2000);
    this.emitLog(`Página de agendamento: ${page.url()}`);

    if (page.url().includes("/login")) {
      this.emitStatus({
        text: "Sessão expirada. Efetuando login novamente...",
        type: "WARNING",
      });
      await this.fazerLogin(page, email, senha, urlLogin);
      await page.goto(urlAgendamento, { waitUntil: "domcontentloaded" });
      await this.esperar(2000);
    }

    const textPagina = await page.innerText("body");
    const semHorario = TEXTOS_SEM_HORARIO.some((texto) =>
      textPagina.includes(texto),
    );
    this.emitLog(
      semHorario
        ? "Página confirmou que não há horários disponíveis."
        : "Texto de horários indisponíveis não encontrado; revisar a página.",
    );
    return !semHorario;
  }

  async start(config) {
    const { email, senha, urlProcesso, intervaloMinutos, headless } = config;
    const urlLogin = "https://ec-portoprincipe.itamaraty.gov.br/login";

    this.running = true;
    this.stopNotified = false;
    this.slotFound = false;
    this.emitStatus({ text: "Iniciando o navegador...", type: "INFO" });
    this.emitLog(
      `Monitor configurado para checar a cada ${intervaloMinutos} minuto(s).`,
    );

    try {
      this.browser = await chromium.launch({
        headless:
          process.env.PLAYWRIGHT_HEADLESS === "true"
            ? true
            : (headless ?? true),
      });
      const context = await this.browser.newContext();
      const page = await context.newPage();
      page.on("pageerror", (error) =>
        this.emitLog(`Erro JavaScript na página: ${error.message}`),
      );
      page.on("requestfailed", (request) =>
        this.emitLog(
          `Requisição falhou: ${request.method()} ${request.url()} (${request.failure()?.errorText || "erro desconhecido"})`,
        ),
      );

      await this.fazerLogin(page, email, senha, urlLogin);

      while (this.running) {
        let disponivel = false;

        try {
          disponivel = await this.checarHorarios(
            page,
            urlProcesso,
            email,
            senha,
            urlLogin,
          );
        } catch (err) {
          this.emitStatus({
            text: "Falha de conexão na verificação. Tentando no próximo ciclo.",
            type: "ERROR",
          });
        }

        if (disponivel) {
          this.emitStatus({
            text: "🚨 HORÁRIO DISPONÍVEL ENCONTRADO!",
            type: "SUCCESS",
          });
          this.emitLog("Vaga liberada detectada no sistema.");
          this.slotFound = true;
          this.onVagaEncontrada();
          break;
        } else {
          this.emitStatus({
            text: `Sem horários no momento. Próxima checagem em ${intervaloMinutos} min.`,
            type: "INFO",
          });
          this.emitLog("Sem horários disponíveis nesta verificação.");
          await this.esperar(intervaloMinutos * 60 * 1000);
        }
      }
    } catch (error) {
      this.emitStatus({
        text: `Erro no monitor: ${error.message}`,
        type: "ERROR",
      });
    } finally {
      await this.stop({ closeBrowser: !this.slotFound });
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
      await browser.close();
    }

    if (this.stopNotified) return;
    this.stopNotified = true;
    this.emitStatus({
      text: this.slotFound
        ? "Vaga encontrada. Navegador mantido aberto para conferência."
        : "Monitoramento parado.",
      type: this.slotFound ? "SUCCESS" : "INFO",
    });
    this.emitLog(
      this.slotFound
        ? "Monitoramento encerrado; navegador mantido aberto."
        : "Navegador de automação encerrado.",
    );
  }
}

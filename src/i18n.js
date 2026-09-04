export const IDIOMAS = [
  { code: "pt", label: "Português", flag: "🇧🇷" },
  { code: "fr", label: "Français", flag: "🇫🇷" },
  { code: "en", label: "English", flag: "🇬🇧" },
];

const TEXTOS = {
  pt: {
    subtitle: "Painel Automatizado de Agendamento",
    active: "Ativo",
    stopped: "Parado",
    language: "Idioma",
    systemStatus: "STATUS DO SISTEMA",
    waiting: "Aguardando início...",
    email: "E-mail",
    password: "Senha",
    processUrl: "URL / ID do Processo",
    interval: "Intervalo (Minutos)",
    hiddenMode: "Modo Oculto (Headless)",
    start: "Iniciar",
    stop: "Parar",
    alarmTitle: "HORÁRIO DISPONÍVEL!",
    alarmText: "Sua vaga foi encontrada. Finalize o agendamento no e-Consular!",
    stopAlarm: "Já Recebi o Agendamento (Parar Alarme)",
    logsTitle: "PAINEL DE LOGS DO MONITOR",
    waitingLogs: "Aguardando início das operações...",
    statusReady: "Sistema pronto.",
    statusStarting: "Iniciando o navegador...",
    statusLoggingIn: "Efetuando login no e-Consular...",
    statusWaitingLogin: "Aguardando validação do login...",
    statusChecking: "Verificando horários no sistema...",
    statusSessionExpired: "Sessão expirada. Efetuando login novamente...",
    statusConnectionFailure:
      "Falha de conexão na verificação. Tentando no próximo ciclo.",
    statusNoSlots:
      "Sem horários no momento. Próxima checagem em {minutes} min.",
    statusTemporaryError: "Erro temporário. Nova tentativa em {minutes} min.",
    statusStopped: "Monitoramento parado.",
    statusSlotFound:
      "Vaga encontrada. Navegador mantido aberto para conferência.",
    statusMonitorError: "Erro no monitor: {message}",
    statusConfirmed: "✅ AGENDAMENTO CONFIRMADO COM SUCESSO!",
    statusUnconfirmed: "⚠️ AÇÃO ENVIADA, MAS A CONFIRMAÇÃO NÃO FOI COMPROVADA.",
    cycle: "Ciclo",
    nextCheck: "Próxima verificação",
  },
  fr: {
    subtitle: "Panneau automatisé de rendez-vous",
    active: "Actif",
    stopped: "Arrêté",
    language: "Langue",
    systemStatus: "ÉTAT DU SYSTÈME",
    waiting: "En attente du démarrage...",
    email: "E-mail",
    password: "Mot de passe",
    processUrl: "URL / ID du processus",
    interval: "Intervalle (minutes)",
    hiddenMode: "Mode invisible (Headless)",
    start: "Démarrer",
    stop: "Arrêter",
    alarmTitle: "CRÉNEAU DISPONIBLE !",
    alarmText:
      "Votre créneau a été trouvé. Finalisez le rendez-vous e-Consular !",
    stopAlarm: "J'ai reçu le rendez-vous (arrêter l'alarme)",
    logsTitle: "JOURNAL DU MONITEUR",
    waitingLogs: "En attente du début des opérations...",
    statusReady: "Système prêt.",
    statusStarting: "Démarrage du navigateur...",
    statusLoggingIn: "Connexion à e-Consular...",
    statusWaitingLogin: "En attente de la validation de la connexion...",
    statusChecking: "Vérification des créneaux dans le système...",
    statusSessionExpired: "Session expirée. Nouvelle connexion...",
    statusConnectionFailure:
      "Échec de connexion lors de la vérification. Nouvel essai au prochain cycle.",
    statusNoSlots:
      "Aucun créneau pour le moment. Prochaine vérification dans {minutes} min.",
    statusTemporaryError: "Erreur temporaire. Nouvel essai dans {minutes} min.",
    statusStopped: "Surveillance arrêtée.",
    statusSlotFound:
      "Créneau trouvé. Navigateur conservé ouvert pour vérification.",
    statusMonitorError: "Erreur du moniteur : {message}",
    statusConfirmed: "✅ RENDEZ-VOUS CONFIRMÉ AVEC SUCCÈS !",
    statusUnconfirmed:
      "⚠️ ACTION ENVOYÉE, MAIS LA CONFIRMATION N'EST PAS PROUVÉE.",
    cycle: "Cycle",
    nextCheck: "Prochaine vérification",
  },
  en: {
    subtitle: "Automated Appointment Panel",
    active: "Active",
    stopped: "Stopped",
    language: "Language",
    systemStatus: "SYSTEM STATUS",
    waiting: "Waiting to start...",
    email: "E-mail",
    password: "Password",
    processUrl: "Process URL / ID",
    interval: "Interval (minutes)",
    hiddenMode: "Headless mode",
    start: "Start",
    stop: "Stop",
    alarmTitle: "APPOINTMENT AVAILABLE!",
    alarmText: "Your slot was found. Complete the appointment on e-Consular!",
    stopAlarm: "I received the appointment (stop alarm)",
    logsTitle: "MONITOR LOG PANEL",
    waitingLogs: "Waiting for operations to start...",
    statusReady: "System ready.",
    statusStarting: "Starting browser...",
    statusLoggingIn: "Logging in to e-Consular...",
    statusWaitingLogin: "Waiting for login validation...",
    statusChecking: "Checking appointments in the system...",
    statusSessionExpired: "Session expired. Logging in again...",
    statusConnectionFailure:
      "Connection failure during check. Trying again on the next cycle.",
    statusNoSlots:
      "No appointments at the moment. Next check in {minutes} min.",
    statusTemporaryError: "Temporary error. Retrying in {minutes} min.",
    statusStopped: "Monitoring stopped.",
    statusSlotFound: "Appointment found. Browser kept open for review.",
    statusMonitorError: "Monitor error: {message}",
    statusConfirmed: "✅ APPOINTMENT CONFIRMED SUCCESSFULLY!",
    statusUnconfirmed: "⚠️ ACTION SENT, BUT CONFIRMATION WAS NOT VERIFIED.",
    cycle: "Cycle",
    nextCheck: "Next check",
  },
};

export function getText(language, key) {
  return TEXTOS[language]?.[key] || TEXTOS.pt[key] || key;
}

function replaceMinutes(template, text) {
  const match = text.match(/(\d+(?:[.,]\d+)?) min/);
  return match ? template.replace("{minutes}", match[1]) : template;
}

export function translateStatus(status, language) {
  const text = status?.text || "";
  const keyByText = {
    "Sistema pronto.": "statusReady",
    "Iniciando o navegador...": "statusStarting",
    "✅ AGENDAMENTO CONFIRMADO COM SUCESSO!": "statusConfirmed",
    "⚠️ AÇÃO ENVIADA, MAS A CONFIRMAÇÃO NÃO FOI COMPROVADA.":
      "statusUnconfirmed",
    "Efetuando login no e-Consular...": "statusLoggingIn",
    "Aguardando validação do login...": "statusWaitingLogin",
    "Verificando horários no sistema...": "statusChecking",
    "Sessão expirada. Efetuando login novamente...": "statusSessionExpired",
    "Falha de conexão na verificação. Tentando no próximo ciclo.":
      "statusConnectionFailure",
    "Monitoramento parado.": "statusStopped",
    "Vaga encontrada. Navegador mantido aberto para conferência.":
      "statusSlotFound",
  };
  const key = keyByText[text];
  if (key) return { ...status, text: getText(language, key) };

  if (/^Sem horários no momento\./i.test(text)) {
    return {
      ...status,
      text: replaceMinutes(getText(language, "statusNoSlots"), text),
    };
  }
  if (/^Erro temporário\./i.test(text)) {
    return {
      ...status,
      text: replaceMinutes(getText(language, "statusTemporaryError"), text),
    };
  }
  if (/^Erro no monitor:\s*/i.test(text)) {
    return {
      ...status,
      text: getText(language, "statusMonitorError").replace(
        "{message}",
        text.replace(/^Erro no monitor:\s*/i, ""),
      ),
    };
  }
  return status;
}

const LOG_TRADUCOES = {
  "Navegando para a página de login...": {
    fr: "Navigation vers la page de connexion...",
    en: "Opening the login page...",
  },
  "Aguardando início das operações...": {
    fr: "En attente du début des opérations...",
    en: "Waiting for operations to start...",
  },
  "Página confirmou que não há horários disponíveis.": {
    fr: "La page a confirmé qu'aucun créneau n'est disponible.",
    en: "The page confirmed that no appointments are available.",
  },
  "Sem horários disponíveis nesta verificação.": {
    fr: "Aucun créneau disponible lors de cette vérification.",
    en: "No appointments available in this check.",
  },
  "Vaga liberada detectada no sistema.": {
    fr: "Un créneau disponible a été détecté.",
    en: "An available appointment was detected.",
  },
  "Nenhuma opção selecionável foi encontrada no calendário.": {
    fr: "Aucune option sélectionnable trouvée dans le calendrier.",
    en: "No selectable option was found in the calendar.",
  },
  "Iniciando uma nova sessão do Chromium...": {
    fr: "Démarrage d'une nouvelle session Chromium...",
    en: "Starting a new Chromium session...",
  },
  "Chromium foi desconectado; recuperação será tentada.": {
    fr: "Chromium a été déconnecté ; une récupération sera tentée.",
    en: "Chromium disconnected; recovery will be attempted.",
  },
  "A página não confirmou disponibilidade nem exibiu selects de horário.": {
    fr: "La page n'a pas confirmé la disponibilité et n'a affiché aucun sélecteur d'horaire.",
    en: "The page did not confirm availability or show appointment selectors.",
  },
  "A página retornou uma mensagem de erro após o agendamento.": {
    fr: "La page a renvoyé un message d'erreur après le rendez-vous.",
    en: "The page returned an error message after booking.",
  },
  "A página não exibiu uma mensagem conhecida de confirmação.": {
    fr: "La page n'a affiché aucun message de confirmation connu.",
    en: "The page did not show a known confirmation message.",
  },
  "Disponibilidade detectada": {
    fr: "Disponibilité détectée",
    en: "Availability detected",
  },
  "Vaga liberada detectada no sistema.": {
    fr: "Un créneau disponible a été détecté dans le système.",
    en: "An available appointment was detected in the system.",
  },
};

const LOGS_IMPORTANTES = [
  /Monitor configurado/i,
  /Iniciando ciclo/i,
  /Ciclo .* (concluído|terminou)/i,
  /sem horários disponíveis/i,
  /Disponibilidade detectada/i,
  /Opção .* selecionada/i,
  /AGENDAMENTO CONFIRMADO/i,
  /confirmação não comprovada/i,
  /botão .* agendamento/i,
  /nenhum botão/i,
  /nenhuma opção/i,
  /erro/i,
  /falha/i,
  /desconectado/i,
  /fechada inesperadamente/i,
];

export function isImportantLog(log) {
  const message = log.replace(/^\[[^\]]+\] /, "");
  return LOGS_IMPORTANTES.some((pattern) => pattern.test(message));
}

export function translateLog(log, language) {
  const timestampMatch = log.match(/^\[([^\]]+)\] /);
  const message = log.slice(timestampMatch?.[0].length || 0);
  const timestamp = timestampMatch
    ? `[${formatDateTime(timestampMatch[1], language)}] `
    : "";
  let translated = LOG_TRADUCOES[message]?.[language] || message;
  const dynamicTranslations = [
    [
      /^Monitor configurado para checar a cada (.+) minuto\(s\)\.$/,
      {
        fr: "Surveillance configurée pour vérifier toutes les {value} minute(s).",
        en: "Monitoring configured to check every {value} minute(s).",
      },
    ],
    [
      /^Iniciando ciclo (\d+) de verificação\.$/,
      {
        fr: "Démarrage du cycle {value} de vérification.",
        en: "Starting check cycle {value}.",
      },
    ],
    [
      /^Ciclo (\d+) concluído; sem horários disponíveis\.$/,
      {
        fr: "Cycle {value} terminé ; aucun créneau disponible.",
        en: "Cycle {value} completed; no appointments available.",
      },
    ],
    [
      /^Ciclo (\d+) terminou com erro; próxima tentativa agendada\.$/,
      {
        fr: "Le cycle {value} s'est terminé avec une erreur ; prochain essai programmé.",
        en: "Cycle {value} ended with an error; next attempt scheduled.",
      },
    ],
    [
      /^Disponibilidade detectada \((\d+) select\(s\) visível\(is\)\)\.$/,
      {
        fr: "Disponibilité détectée ({value} sélecteur(s) visible(s)).",
        en: "Availability detected ({value} visible selector(s)).",
      },
    ],
    [
      /^Opção (\d+) selecionada: (.+)$/,
      {
        fr: "Option {value} sélectionnée: {extra}",
        en: "Option {value} selected: {extra}",
      },
    ],
  ];
  for (const [pattern, translations] of dynamicTranslations) {
    const match = message.match(pattern);
    if (match && translations[language]) {
      translated = translations[language]
        .replace("{value}", match[1])
        .replace("{extra}", match[2] || "");
      break;
    }
  }
  return `${timestamp}${translated}`;
}

export function formatDateTime(value, language = "pt") {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const locales = { pt: "pt-BR", fr: "fr-FR", en: "en-GB" };
  return new Intl.DateTimeFormat(locales[language] || locales.pt, {
    dateStyle: "short",
    timeStyle: "medium",
  }).format(date);
}

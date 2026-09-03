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
    statusConfirmed: "✅ APPOINTMENT CONFIRMED SUCCESSFULLY!",
    statusUnconfirmed: "⚠️ ACTION SENT, BUT CONFIRMATION WAS NOT VERIFIED.",
    cycle: "Cycle",
    nextCheck: "Next check",
  },
};

export function getText(language, key) {
  return TEXTOS[language]?.[key] || TEXTOS.pt[key] || key;
}

export function translateStatus(status, language) {
  const text = status?.text || "";
  const keyByText = {
    "Sistema pronto.": "statusReady",
    "Iniciando o navegador...": "statusStarting",
    "✅ AGENDAMENTO CONFIRMADO COM SUCESSO!": "statusConfirmed",
    "⚠️ AÇÃO ENVIADA, MAS A CONFIRMAÇÃO NÃO FOI COMPROVADA.":
      "statusUnconfirmed",
  };
  const key = keyByText[text];
  return key ? { ...status, text: getText(language, key) } : status;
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
    ? `[${formatDateTime(timestampMatch[1])}] `
    : "";
  return `${timestamp}${LOG_TRADUCOES[message]?.[language] || message}`;
}

export function formatDateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "short",
    timeStyle: "medium",
  }).format(date);
}

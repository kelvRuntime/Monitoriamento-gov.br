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
    statusNextCheckAt: "Próxima checagem às {time}.",
    statusInvalidInterval: "Intervalo inválido. Use pelo menos 1 minuto.",
    statusNoSlotsAtChange:
      "Sem horários no momento. Próxima verificação programada.",
    statusTemporaryErrorAtChange:
      "Erro temporário. Nova tentativa programada.",
    statusManualReview:
      "Agendamento enviado sem confirmação. Confira a página antes de tentar novamente.",
    statusActionSent:
      "Ação enviada. Navegador mantido aberto para conferência.",
    statusRepeatedSlot:
      "A mesma opção já foi recusada. Próxima verificação programada.",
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
    statusNextCheckAt: "Prochaine vérification à {time}.",
    statusInvalidInterval: "Intervalle invalide. Utilisez au moins 1 minute.",
    statusNoSlotsAtChange:
      "Aucun créneau pour le moment. Une nouvelle vérification est programmée.",
    statusTemporaryErrorAtChange:
      "Erreur temporaire. Une nouvelle tentative est programmée.",
    statusManualReview:
      "Demande envoyée sans confirmation. Vérifiez la page avant de réessayer.",
    statusActionSent:
      "Action envoyée. Navigateur conservé ouvert pour vérification.",
    statusRepeatedSlot:
      "La même option a déjà été refusée. Une nouvelle vérification est programmée.",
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
    statusNextCheckAt: "Next check at {time}.",
    statusInvalidInterval: "Invalid interval. Use at least 1 minute.",
    statusNoSlotsAtChange:
      "No appointments at the moment. Another check is scheduled.",
    statusTemporaryErrorAtChange:
      "Temporary error. Another attempt is scheduled.",
    statusManualReview:
      "Appointment request sent without confirmation. Check the page before trying again.",
    statusActionSent: "Action sent. Browser kept open for review.",
    statusRepeatedSlot:
      "The same option was already rejected. Another check is scheduled.",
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
    "Intervalo inválido. Use pelo menos 1 minuto.": "statusInvalidInterval",
    "Ação enviada, mas o agendamento precisa de conferência manual.":
      "statusManualReview",
    "Ação enviada. Navegador mantido aberto para conferência.":
      "statusActionSent",
    "A mesma opção já foi recusada. Próxima verificação programada.":
      "statusRepeatedSlot",
  };
  const key = keyByText[text];
  if (key) return { ...status, text: getText(language, key) };

  if (/^Próxima checagem às .+\.$/i.test(text)) {
    return {
      ...status,
      text: getText(language, "statusNextCheckAt").replace(
        "{time}",
        text.replace(/^Próxima checagem às /i, "").replace(/\.$/, ""),
      ),
    };
  }
  if (/^Sem horários no momento\. Próxima checagem no próximo horário de troca\.$/i.test(text)) {
    return { ...status, text: getText(language, "statusNoSlotsAtChange") };
  }
  if (/^Erro temporário\. Nova tentativa no próximo horário de troca\.$/i.test(text)) {
    return {
      ...status,
      text: getText(language, "statusTemporaryErrorAtChange"),
    };
  }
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
    fr: "La page a renvoyé un message d'erreur après la demande de rendez-vous.",
    en: "The page returned an error message after the appointment request.",
  },
  "A página não exibiu uma mensagem conhecida de confirmação.": {
    fr: "La page n'a affiché aucun message de confirmation connu.",
    en: "The page did not show a known confirmation message.",
  },
  "Disponibilidade indicada, mas nenhum horário selecionável foi encontrado; nenhum agendamento foi enviado.": {
    fr: "Disponibilité détectée, mais aucun créneau sélectionnable n'a été trouvé ; aucune demande n'a été envoyée.",
    en: "Availability was indicated, but no selectable time was found; no appointment request was sent.",
  },
  "Horário detectado, mas o botão para abrir a confirmação não foi encontrado.": {
    fr: "Un créneau a été détecté, mais le bouton permettant d'ouvrir la confirmation est introuvable.",
    en: "A time was detected, but the button to open the confirmation was not found.",
  },
  "O botão de agendamento foi clicado, mas o modal não abriu.": {
    fr: "Le bouton de rendez-vous a été cliqué, mais la fenêtre de confirmation ne s'est pas ouverte.",
    en: "The appointment button was clicked, but the confirmation dialog did not open.",
  },
  "Modal de agendamento aberto, mas o botão afirmativo não foi encontrado.": {
    fr: "La fenêtre de rendez-vous s'est ouverte, mais le bouton de confirmation est introuvable.",
    en: "The appointment dialog opened, but its confirmation button was not found.",
  },
  "O site recusou o horário como indisponível; rechecando a disponibilidade uma vez agora.": {
    fr: "Le site a refusé le créneau comme indisponible ; nouvelle vérification immédiate de la disponibilité.",
    en: "The site rejected the time as unavailable; checking availability once more now.",
  },
  "A vaga continua indisponível após a rechecagem; próxima busca seguirá o intervalo configurado.": {
    fr: "Le créneau reste indisponible après cette vérification ; la prochaine recherche suivra l'intervalle configuré.",
    en: "The slot is still unavailable after rechecking; the next search will follow the configured interval.",
  },
  "A combinação de data e horário já foi recusada; ela não será enviada novamente.": {
    fr: "Cette combinaison de date et d'heure a déjà été refusée ; elle ne sera pas envoyée à nouveau.",
    en: "This date and time combination was already rejected; it will not be submitted again.",
  },
  "A combinação recusada foi ignorada; o monitor continuará no intervalo configurado.": {
    fr: "La combinaison refusée a été ignorée ; la surveillance continuera selon l'intervalle configuré.",
    en: "The rejected combination was skipped; monitoring will continue at the configured interval.",
  },
  "Monitoramento pausado para evitar uma segunda tentativa automática sem confirmação.": {
    fr: "La surveillance est en pause pour éviter une deuxième tentative automatique sans confirmation.",
    en: "Monitoring is paused to avoid a second automatic attempt without confirmation.",
  },
  "Página do Chromium foi fechada inesperadamente.": {
    fr: "La page Chromium s'est fermée de manière inattendue.",
    en: "The Chromium page closed unexpectedly.",
  },
  "Disponibilidade detectada": {
    fr: "Disponibilité détectée",
    en: "Availability detected",
  },
};

const LOGS_IMPORTANTES = [
  /Monitor configurado/i,
  /Iniciando ciclo/i,
  /Ciclo .* (concluído|terminou)/i,
  /sem horários disponíveis/i,
  /indisponível após a rechecagem/i,
  /recusou o horário/i,
  /combinação .* já foi recusada/i,
  /combinação recusada foi ignorada/i,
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
  /monitoramento pausado/i,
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
      /^Monitor configurado para checar a cada (.+) minuto\(s\), priorizando :00 e :30, com uma rechecagem após 5 segundos nessas viradas\.$/,
      {
        fr: "Surveillance configurée pour vérifier toutes les {value} minute(s), en privilégiant :00 et :30 avec une nouvelle vérification après 5 secondes.",
        en: "Monitoring configured to check every {value} minute(s), prioritizing :00 and :30 with one recheck after 5 seconds.",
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
    [
      /^Executando rechecagem do ciclo (\d+)\.$/,
      {
        fr: "Nouvelle vérification du cycle {value}.",
        en: "Rechecking cycle {value}.",
      },
    ],
    [
      /^Botão de agendamento clicado: (.+)$/,
      {
        fr: "Bouton de rendez-vous cliqué : {value}",
        en: "Appointment button clicked: {value}",
      },
    ],
    [
      /^Confirmação do agendamento clicada: (.+)$/,
      {
        fr: "Bouton de confirmation du rendez-vous cliqué : {value}",
        en: "Appointment confirmation button clicked: {value}",
      },
    ],
    [
      /^AGENDAMENTO CONFIRMADO\. Página final: (.+)$/,
      {
        fr: "RENDEZ-VOUS CONFIRMÉ. Page finale : {value}",
        en: "APPOINTMENT CONFIRMED. Final page: {value}",
      },
    ],
    [
      /^Confirmação não comprovada após o clique\. Página atual: (.+)$/,
      {
        fr: "Confirmation non vérifiée après le clic. Page actuelle : {value}",
        en: "Confirmation was not verified after the click. Current page: {value}",
      },
    ],
    [
      /^Erro durante a verificação: (.+)$/,
      {
        fr: "Erreur pendant la vérification : {value}",
        en: "Error during check: {value}",
      },
    ],
    [
      /^Erro JavaScript na página: (.+)$/,
      {
        fr: "Erreur JavaScript sur la page : {value}",
        en: "JavaScript error on page: {value}",
      },
    ],
    [
      /^Requisição falhou: (.+)$/,
      {
        fr: "Échec de la requête : {value}",
        en: "Request failed: {value}",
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

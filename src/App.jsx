import React, { useState, useCallback } from "react";
import { Header } from "./components/Header";
import { StatusCard } from "./components/StatusCard";
import { ConfigForm } from "./components/ConfigForm";
import { Terminal } from "./components/Terminal";
import { AlarmBanner } from "./components/AlarmBanner";
import { useSocket } from "./hooks/useSocket";
import { useAudioAlarm } from "./hooks/useAudioAlarm";
import { IDIOMAS, translateStatus } from "./i18n";

export function App() {
  const [language, setLanguage] = useState(() => {
    const savedLanguage = localStorage.getItem("econsular-language");
    return IDIOMAS.some(({ code }) => code === savedLanguage)
      ? savedLanguage
      : "pt";
  });
  const [currentStatus, setCurrentStatus] = useState({
    text: "Sistema pronto.",
    type: "INFO",
    timestamp: "",
  });

  const { alarmActive, initAudio, startAlarm, stopAlarm } = useAudioAlarm();

  const handleAlerta = useCallback(() => {
    startAlarm();
  }, [startAlarm]);

  const handleStatusUpdate = useCallback((statusObj) => {
    setCurrentStatus(statusObj);
  }, []);

  const changeLanguage = (nextLanguage) => {
    setLanguage(nextLanguage);
    localStorage.setItem("econsular-language", nextLanguage);
  };

  const { logs, isRunning, sendStart, sendStop } = useSocket(
    handleAlerta,
    handleStatusUpdate,
  );

  const handleStart = (formData) => {
    initAudio();
    sendStart(formData);
  };

  return (
    <div className="app-container">
      <Header
        isRunning={isRunning}
        language={language}
        onLanguageChange={changeLanguage}
      />
      <AlarmBanner
        active={alarmActive}
        onStopAlarm={stopAlarm}
        language={language}
      />
      <StatusCard
        currentStatus={translateStatus(currentStatus, language)}
        isRunning={isRunning}
        language={language}
      />
      <ConfigForm
        isRunning={isRunning}
        onStart={handleStart}
        onStop={sendStop}
        language={language}
      />
      <Terminal logs={logs} language={language} />
    </div>
  );
}

import React, { useState, useCallback } from "react";
import { Header } from "./components/Header";
import { StatusCard } from "./components/StatusCard";
import { ConfigForm } from "./components/ConfigForm";
import { Terminal } from "./components/Terminal";
import { AlarmBanner } from "./components/AlarmBanner";
import { useSocket } from "./hooks/useSocket";
import { useAudioAlarm } from "./hooks/useAudioAlarm";

export function App() {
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
      <Header isRunning={isRunning} />
      <AlarmBanner active={alarmActive} onStopAlarm={stopAlarm} />
      <StatusCard currentStatus={currentStatus} isRunning={isRunning} />
      <ConfigForm
        isRunning={isRunning}
        onStart={handleStart}
        onStop={sendStop}
      />
      <Terminal logs={logs} />
    </div>
  );
}

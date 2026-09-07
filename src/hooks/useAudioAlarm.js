import { useState, useRef, useCallback, useEffect } from "react";

export function useAudioAlarm() {
  const [alarmActive, setAlarmActive] = useState(false);
  const audioCtxRef = useRef(null);
  const intervalRef = useRef(null);
  const timeoutRefs = useRef(new Set());
  const oscillatorRefs = useRef(new Set());

  const initAudio = useCallback(() => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      audioCtxRef.current = new AudioCtx();
    }

    const buffer = audioCtxRef.current.createBuffer(1, 1, 22050);
    const source = audioCtxRef.current.createBufferSource();
    source.buffer = buffer;
    source.connect(audioCtxRef.current.destination);
    source.start(0);

    if (audioCtxRef.current.state === "suspended") {
      void audioCtxRef.current.resume();
    }
  }, []);

  const playTone = useCallback((freq, type = "square", duration = 0.25) => {
    if (!audioCtxRef.current) return;

    const osc = audioCtxRef.current.createOscillator();
    const gain = audioCtxRef.current.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtxRef.current.currentTime);
    gain.gain.setValueAtTime(0.4, audioCtxRef.current.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      audioCtxRef.current.currentTime + duration,
    );

    osc.connect(gain);
    gain.connect(audioCtxRef.current.destination);
    oscillatorRefs.current.add(osc);
    osc.addEventListener("ended", () => oscillatorRefs.current.delete(osc), {
      once: true,
    });

    osc.start();
    osc.stop(audioCtxRef.current.currentTime + duration);
  }, []);

  const startAlarm = useCallback(() => {
    initAudio();
    setAlarmActive(true);

    if (intervalRef.current) clearInterval(intervalRef.current);

    playTone(880, "square", 0.35);
    intervalRef.current = setInterval(() => {
      playTone(880, "square", 0.25);
      const timeout = setTimeout(() => {
        timeoutRefs.current.delete(timeout);
        playTone(1200, "square", 0.25);
      }, 300);
      timeoutRefs.current.add(timeout);
    }, 800);
  }, [initAudio, playTone]);

  const stopAlarm = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    timeoutRefs.current.forEach((timeout) => clearTimeout(timeout));
    timeoutRefs.current.clear();
    oscillatorRefs.current.forEach((oscillator) => {
      try {
        oscillator.stop();
      } catch {
        // The oscillator may already have ended naturally.
      }
    });
    oscillatorRefs.current.clear();
    setAlarmActive(false);
  }, []);

  useEffect(() => stopAlarm, [stopAlarm]);

  return { alarmActive, initAudio, startAlarm, stopAlarm };
}

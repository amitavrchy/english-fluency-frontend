"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/* Minimal typings for the Web Speech API (not in the DOM lib for every browser). */
interface RecognitionResult {
  isFinal: boolean;
  0: { transcript: string };
}
interface RecognitionEvent {
  resultIndex: number;
  results: ArrayLike<RecognitionResult>;
}
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: RecognitionEvent) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  start(): void;
  stop(): void;
}
type RecognitionCtor = new () => Recognition;

function getCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export const captionsSupported = () => getCtor() !== null;

/**
 * Live captions of the learner's own answer, using the browser's speech recognition.
 * "en-IN" recognises South Asian accents better than "en-US". Chrome stops after silence,
 * so recognition restarts until stop() is called.
 */
export function useCaptions() {
  const [live, setLive] = useState("");
  const [error, setError] = useState<string | null>(null);
  const recognition = useRef<Recognition | null>(null);
  const finalText = useRef("");
  const interim = useRef("");
  const active = useRef(false);

  const stop = useCallback((): string => {
    active.current = false;
    recognition.current?.stop();
    recognition.current = null;
    const text = `${finalText.current} ${interim.current}`.replace(/\s+/g, " ").trim();
    finalText.current = "";
    interim.current = "";
    setLive("");
    return text;
  }, []);

  const start = useCallback(() => {
    const Ctor = getCtor();
    if (!Ctor) return;
    stop();
    active.current = true;
    const begin = () => {
      const rec = new Ctor();
      rec.lang = "en-IN";
      rec.continuous = true;
      rec.interimResults = true;
      rec.onresult = (event) => {
        let pending = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          if (result.isFinal) finalText.current = `${finalText.current} ${result[0].transcript}`;
          else pending += result[0].transcript;
        }
        interim.current = pending;
        setLive(`${finalText.current} ${pending}`.replace(/\s+/g, " ").trim());
      };
      rec.onerror = (event) => {
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          active.current = false;
          setError("Captions need microphone permission. Allow it in your browser's site settings.");
        }
      };
      rec.onend = () => {
        if (active.current) {
          finalText.current = `${finalText.current} ${interim.current}`;
          interim.current = "";
          begin();
        }
      };
      recognition.current = rec;
      try {
        rec.start();
      } catch {
        // Already started; ignore.
      }
    };
    begin();
  }, [stop]);

  useEffect(() => () => void stop(), [stop]);

  return { live, error, start, stop };
}

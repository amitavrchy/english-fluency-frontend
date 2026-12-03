"use client";

/**
 * Plays a curated audio file when one exists; otherwise falls back to the device's built-in
 * text-to-speech voice. The fallback runs locally in the browser, no external service.
 */
let current: HTMLAudioElement | null = null;

export function stopSpeaking() {
  current?.pause();
  current = null;
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
}

function pickVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((voice) => voice.lang === "en-GB" && /female|serena|kate|libby|sonia/i.test(voice.name)) ??
    voices.find((voice) => voice.lang === "en-GB") ??
    voices.find((voice) => voice.lang.startsWith("en"))
  );
}

export function speak(text: string, options: { audioUrl?: string | null; rate?: number } = {}): Promise<void> {
  stopSpeaking();
  const rate = options.rate ?? 1;
  return new Promise((resolve) => {
    if (options.audioUrl) {
      const audio = new Audio(options.audioUrl);
      audio.playbackRate = rate;
      audio.onended = () => resolve();
      audio.onerror = () => resolve();
      current = audio;
      void audio.play().catch(() => resolve());
      return;
    }
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      resolve();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-GB";
    utterance.rate = 0.95 * rate;
    const voice = pickVoice();
    if (voice) utterance.voice = voice;
    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();
    window.speechSynthesis.speak(utterance);
  });
}

export const canSpeak = () =>
  typeof window !== "undefined" && ("speechSynthesis" in window || typeof Audio !== "undefined");

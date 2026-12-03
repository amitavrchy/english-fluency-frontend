"use client";

import { Volume2 } from "lucide-react";
import { useState } from "react";
import { speak } from "@/lib/audio/speak";
import { cn } from "@/lib/utils";

export function ListenButton({
  text,
  audioUrl,
  rate,
  label = "Listen",
  className,
}: {
  text: string;
  audioUrl?: string | null;
  rate?: number;
  label?: string;
  className?: string;
}) {
  const [playing, setPlaying] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        setPlaying(true);
        await speak(text, { audioUrl, rate });
        setPlaying(false);
      }}
      aria-label={`${label}: ${text}`}
      className={cn(
        "inline-grid size-10 shrink-0 place-items-center rounded-full transition-colors",
        playing ? "bg-marigold text-on-marigold" : "bg-mist/70 text-ink hover:bg-mist",
        className,
      )}
    >
      <Volume2 className="size-[1.1rem]" aria-hidden />
    </button>
  );
}

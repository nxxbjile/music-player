import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function formatDuration(seconds?: number | null) {
  if (!seconds || Number.isNaN(seconds)) {
    return "00:00";
  }

  const total = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(total / 60);
  const secs = total % 60;

  return `${mins.toString().padStart(2, "0")}:${secs
    .toString()
    .padStart(2, "0")}`;
}

export type LyricLine = {
  time: number;
  line: string;
};

export function parseLRC(text?: string | null): LyricLine[] {
  if (!text) {
    return [];
  }

  const lyricLines = text
    .split(/\r?\n/)
    .map((rawLine) => rawLine.trim())
    .filter(Boolean)
    .flatMap((rawLine) => {
      const matches = [...rawLine.matchAll(/\[(\d{2}):(\d{2})(?:\.(\d{1,2}))?\]/g)];

      if (matches.length === 0) {
        return [];
      }

      const line = rawLine.replace(/\[[^\]]+\]/g, "").trim();

      return matches.map((match) => {
        const minutes = Number(match[1] ?? 0);
        const seconds = Number(match[2] ?? 0);
        const hundredths = Number((match[3] ?? "0").padEnd(2, "0"));

        return {
          time: minutes * 60 + seconds + hundredths / 100,
          line,
        };
      });
    })
    .sort((a, b) => a.time - b.time);

  return lyricLines;
}

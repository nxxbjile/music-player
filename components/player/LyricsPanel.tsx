"use client";

import { useEffect, useMemo, useRef } from "react";

import { ScrollArea } from "@/components/ui/scroll-area";
import { parseLRC } from "@/lib/utils";

type LyricsPanelProps = {
  lyrics: string | null | undefined;
  currentTime: number;
};

export function LyricsPanel({ lyrics, currentTime }: LyricsPanelProps) {
  const lineRefs = useRef<Array<HTMLParagraphElement | null>>([]);
  const parsedLyrics = useMemo(() => parseLRC(lyrics), [lyrics]);

  const activeIndex = useMemo(() => {
    if (!parsedLyrics.length) {
      return -1;
    }

    return parsedLyrics.findLastIndex((line) => line.time <= currentTime);
  }, [currentTime, parsedLyrics]);

  useEffect(() => {
    if (activeIndex >= 0) {
      lineRefs.current[activeIndex]?.scrollIntoView({
        block: "center",
        behavior: "smooth",
      });
    }
  }, [activeIndex]);

  if (!lyrics) {
    return (
      <div className="rounded-[1.75rem] border border-white/10 bg-black/15 p-5 text-sm text-muted-foreground">
        No lyrics available for this track.
      </div>
    );
  }

  if (!parsedLyrics.length) {
    return (
      <div className="rounded-[1.75rem] border border-white/10 bg-black/15 p-5 text-sm leading-7 text-white/85">
        {lyrics}
      </div>
    );
  }

  return (
    <ScrollArea className="h-[320px] rounded-[1.75rem] border border-white/10 bg-black/15 p-5">
      <div className="space-y-4">
        {parsedLyrics.map((line, index) => (
          <p
            key={`${line.time}-${line.line}-${index}`}
            ref={(element) => {
              lineRefs.current[index] = element;
            }}
            className={
              index === activeIndex
                ? "text-lg font-medium text-white"
                : "text-sm text-white/55"
            }
          >
            {line.line || "..."}
          </p>
        ))}
      </div>
    </ScrollArea>
  );
}

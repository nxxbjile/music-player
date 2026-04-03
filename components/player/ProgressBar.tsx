"use client";

import { Slider } from "@/components/ui/slider";
import { formatDuration } from "@/lib/utils";

type ProgressBarProps = {
  currentTime: number;
  duration: number;
  onSeek: (value: number) => void;
  showTime?: boolean;
};

export function ProgressBar({
  currentTime,
  duration,
  onSeek,
  showTime = false,
}: ProgressBarProps) {
  const safeDuration = duration || 0;
  const progressValue =
    safeDuration > 0 ? Math.min(currentTime, safeDuration) : 0;

  return (
    <div className="w-full space-y-2">
      <Slider
        min={0}
        max={safeDuration || 1}
        step={0.1}
        value={[progressValue]}
        onValueChange={(value) => onSeek(value[0] ?? 0)}
      />
      {showTime ? (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{formatDuration(currentTime)}</span>
          <span>-{formatDuration(Math.max(0, safeDuration - currentTime))}</span>
        </div>
      ) : null}
    </div>
  );
}

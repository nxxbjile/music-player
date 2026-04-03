"use client";

import { Volume1, Volume2, VolumeX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

type VolumeControlProps = {
  volume: number;
  isMuted: boolean;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
};

export function VolumeControl({
  volume,
  isMuted,
  onVolumeChange,
  onToggleMute,
}: VolumeControlProps) {
  const Icon = isMuted ? VolumeX : volume > 0.5 ? Volume2 : Volume1;

  return (
    <div className="flex items-center gap-3">
      <Button type="button" variant="ghost" size="icon" onClick={onToggleMute}>
        <Icon className="h-4 w-4" />
      </Button>
      <Slider
        min={0}
        max={1}
        step={0.01}
        value={[isMuted ? 0 : volume]}
        onValueChange={(value) => onVolumeChange(value[0] ?? 0)}
        className="w-24"
      />
    </div>
  );
}

"use client";

import { Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type PlaybackControlsProps = {
  isPlaying: boolean;
  needsInteraction?: boolean;
  playMode: "normal" | "shuffle" | "loop-one" | "loop-list";
  playbackRate: 0.5 | 1 | 1.25 | 1.5 | 2;
  onPrevious: () => void;
  onNext: () => void;
  onTogglePlayPause: () => void;
  onCycleLoopMode: () => void;
  onToggleShuffle: () => void;
  onPlaybackRateChange: (rate: 0.5 | 1 | 1.25 | 1.5 | 2) => void;
};

const speeds: Array<0.5 | 1 | 1.25 | 1.5 | 2> = [0.5, 1, 1.25, 1.5, 2];

export function PlaybackControls({
  isPlaying,
  needsInteraction = false,
  playMode,
  playbackRate,
  onPrevious,
  onNext,
  onTogglePlayPause,
  onCycleLoopMode,
  onToggleShuffle,
  onPlaybackRateChange,
}: PlaybackControlsProps) {
  const LoopIcon = playMode === "loop-one" ? Repeat1 : Repeat;

  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        variant={playMode === "shuffle" ? "secondary" : "ghost"}
        size="icon"
        onClick={onToggleShuffle}
      >
        <Shuffle className="h-4 w-4" />
      </Button>
      <Button type="button" variant="ghost" size="icon" onClick={onPrevious}>
        <SkipBack className="h-5 w-5" />
      </Button>
      <Button
        type="button"
        size="icon"
        onClick={onTogglePlayPause}
        className={needsInteraction ? "ring-2 ring-accent/70 ring-offset-2 ring-offset-background" : undefined}
        title={needsInteraction ? "Enable audio playback" : "Play or pause"}
      >
        {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
      </Button>
      <Button type="button" variant="ghost" size="icon" onClick={onNext}>
        <SkipForward className="h-5 w-5" />
      </Button>
      <Button
        type="button"
        variant={playMode === "loop-list" || playMode === "loop-one" ? "secondary" : "ghost"}
        size="icon"
        onClick={onCycleLoopMode}
      >
        <LoopIcon className="h-4 w-4" />
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" size="sm">
            {playbackRate}x
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {speeds.map((speed) => (
            <DropdownMenuItem key={speed} onClick={() => onPlaybackRateChange(speed)}>
              {speed}x
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

"use client";

import Image from "next/image";
import { Expand, Music2 } from "lucide-react";

import { PlaybackControls } from "@/components/player/PlaybackControls";
import { ProgressBar } from "@/components/player/ProgressBar";
import { VolumeControl } from "@/components/player/VolumeControl";
import { Button } from "@/components/ui/button";
import { usePlayer } from "@/hooks/usePlayer";

export function MiniPlayer() {
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    needsInteraction,
    playbackRate,
    playMode,
    seek,
    setVolume,
    toggleMute,
    togglePlayPause,
    next,
    previous,
    cyclePlayMode,
    toggleShuffle,
    setPlaybackRate,
    toggleExpanded,
  } = usePlayer();

  return (
    <div className="glass fixed bottom-3 left-3 right-3 z-40 rounded-[2rem] border-white/20 px-4 py-4 shadow-2xl backdrop-blur-2xl">
      <div className="grid gap-4 lg:grid-cols-[1.4fr_2fr_1.4fr] lg:items-center">
        <div className="flex min-w-0 items-center gap-4">
          <div className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-white/10">
            {currentSong?.coverUrl ? (
              <Image src={currentSong.coverUrl} alt={currentSong.title} fill className="object-cover" />
            ) : (
              <Music2 className="h-5 w-5 text-muted-foreground" />
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              {currentSong?.title ?? "Nothing playing"}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {typeof currentSong?.author === "object" && currentSong.author
                ? currentSong.author.name
                : "Pick a track from the library"}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex justify-center">
            <PlaybackControls
              isPlaying={isPlaying}
              needsInteraction={needsInteraction}
              playMode={playMode}
              playbackRate={playbackRate}
              onPrevious={previous}
              onNext={next}
              onTogglePlayPause={togglePlayPause}
              onCycleLoopMode={cyclePlayMode}
              onToggleShuffle={toggleShuffle}
              onPlaybackRateChange={setPlaybackRate}
            />
          </div>
          <ProgressBar currentTime={currentTime} duration={duration} onSeek={seek} />
          {needsInteraction && currentSong ? (
            <p className="text-center text-xs font-medium text-accent">
              Browser blocked autoplay. Press play once to enable audio.
            </p>
          ) : null}
        </div>

        <div className="flex items-center justify-end gap-2">
          <VolumeControl
            volume={volume}
            isMuted={isMuted}
            onVolumeChange={setVolume}
            onToggleMute={toggleMute}
          />
          <Button type="button" variant="ghost" size="icon" onClick={toggleExpanded}>
            <Expand className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

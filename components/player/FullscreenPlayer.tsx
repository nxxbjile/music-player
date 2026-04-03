"use client";

import Image from "next/image";
import Link from "next/link";
import { X } from "lucide-react";

import { LyricsPanel } from "@/components/player/LyricsPanel";
import { PlaybackControls } from "@/components/player/PlaybackControls";
import { ProgressBar } from "@/components/player/ProgressBar";
import { QueuePanel } from "@/components/player/QueuePanel";
import { VolumeControl } from "@/components/player/VolumeControl";
import { Button } from "@/components/ui/button";
import { usePlayer } from "@/hooks/usePlayer";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store";

export function FullscreenPlayer() {
  const expanded = useUIStore((state) => state.playerExpanded);
  const toggleExpanded = useUIStore((state) => state.togglePlayerExpanded);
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
    currentIndex,
    queue,
    shuffledQueue,
    seek,
    setVolume,
    toggleMute,
    togglePlayPause,
    next,
    previous,
    cyclePlayMode,
    toggleShuffle,
    setPlaybackRate,
    reorderQueue,
    jumpToQueueIndex,
  } = usePlayer();

  const activeQueue = playMode === "shuffle" ? shuffledQueue : queue;

  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-0 z-50 transition",
        expanded ? "pointer-events-auto opacity-100" : "opacity-0",
      )}
    >
      <div className="absolute inset-0 bg-black/80 backdrop-blur-2xl" />
      {currentSong?.coverUrl ? (
        <Image
          src={currentSong.coverUrl}
          alt={currentSong.title}
          fill
          className="absolute inset-0 object-cover opacity-20 blur-3xl"
        />
      ) : null}
      <div className="relative mx-auto flex h-full max-w-7xl flex-col gap-6 px-4 py-6 lg:grid lg:grid-cols-[1.3fr_0.9fr] lg:px-8">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={toggleExpanded}
          className="absolute right-6 top-6 z-10"
        >
          <X className="h-5 w-5" />
        </Button>

        <div className="flex flex-col justify-center gap-6 rounded-[2rem] border border-white/10 bg-white/5 p-6">
          <div className="mx-auto relative aspect-square w-full max-w-md overflow-hidden rounded-[2.5rem] shadow-2xl">
            {currentSong?.coverUrl ? (
              <Image src={currentSong.coverUrl} alt={currentSong.title} fill className="object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center bg-white/10 text-2xl font-semibold">
                PulseRoom
              </div>
            )}
          </div>

          <div className="text-center">
            <h2 className="font-[var(--font-heading)] text-3xl font-semibold">
              {currentSong?.title ?? "Select a song"}
            </h2>
            {typeof currentSong?.author === "object" && currentSong.author ? (
              <Link href={`/authors/${currentSong.author.id}`} className="mt-2 inline-block text-sm text-white/70 hover:text-white">
                {currentSong.author.name}
              </Link>
            ) : null}
          </div>

          <ProgressBar
            currentTime={currentTime}
            duration={duration}
            onSeek={seek}
            showTime
          />

          <div className="flex flex-wrap items-center justify-center gap-3">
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
            <VolumeControl
              volume={volume}
              isMuted={isMuted}
              onVolumeChange={setVolume}
              onToggleMute={toggleMute}
            />
          </div>
          {needsInteraction && currentSong ? (
            <p className="text-center text-sm font-medium text-accent">
              Playback is waiting for a direct browser-approved click on play.
            </p>
          ) : null}
        </div>

        <div className="grid gap-6 lg:grid-rows-[1fr_1fr]">
          <div>
            <p className="mb-3 text-sm uppercase tracking-[0.2em] text-white/60">Lyrics</p>
            <LyricsPanel lyrics={currentSong?.lyrics} currentTime={currentTime} />
          </div>
          <div>
            <p className="mb-3 text-sm uppercase tracking-[0.2em] text-white/60">Queue</p>
            <QueuePanel
              songs={activeQueue}
              currentIndex={currentIndex}
              onJump={jumpToQueueIndex}
              onReorder={reorderQueue}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

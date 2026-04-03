"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";

import { clearAudioSource, getAudio, loadSongIntoAudio } from "@/lib/audio";
import { usePlayerStore, useQueueStore } from "@/store";

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const currentSong = usePlayerStore((state) => state.currentSong);
  const volume = usePlayerStore((state) => state.volume);
  const isMuted = usePlayerStore((state) => state.isMuted);
  const playbackRate = usePlayerStore((state) => state.playbackRate);
  const countedSongRef = useRef<string | null>(null);

  useEffect(() => {
    const audio = getAudio();

    if (!audio) {
      return;
    }

    const onTimeUpdate = () => {
      usePlayerStore.getState().updateCurrentTime(audio.currentTime);
    };

    const onLoadedMetadata = () => {
      usePlayerStore.getState().setDuration(
        Number.isFinite(audio.duration) ? audio.duration : 0,
      );
    };

    const onPlay = () => {
      const activeSong = usePlayerStore.getState().currentSong;
      usePlayerStore.getState().resume();
      usePlayerStore.getState().setNeedsInteraction(false);

      if (activeSong && countedSongRef.current !== activeSong.id) {
        countedSongRef.current = activeSong.id;
        void fetch(`/api/songs/${activeSong.id}`).catch(() => {
          toast.error("Could not register play count.");
        });
      }
    };

    const onPause = () => {
      if (!audio.ended) {
        usePlayerStore.getState().pause();
      }
    };

    const onEnded = async () => {
      const { playMode, next, currentIndex } = useQueueStore.getState();

      if (playMode === "loop-one") {
        audio.currentTime = 0;
        try {
          await audio.play();
        } catch {
          toast.error("Unable to replay this track.");
        }
        return;
      }

      const nextSong = next();

      if (!nextSong) {
        usePlayerStore.getState().pause();
        usePlayerStore.getState().seek(0);
        return;
      }

      if (
        playMode === "normal" &&
        currentIndex === useQueueStore.getState().queue.length - 1
      ) {
        usePlayerStore.getState().pause();
      } else {
        countedSongRef.current = null;
        const nextAudio = loadSongIntoAudio(nextSong);
        usePlayerStore.setState({
          currentSong: nextSong,
          currentTime: 0,
          duration: 0,
          isPlaying: false,
        });

        try {
          await nextAudio?.play();
          usePlayerStore.getState().play(nextSong);
          usePlayerStore.getState().setDuration(
            nextAudio && Number.isFinite(nextAudio.duration) && nextAudio.duration > 0
              ? nextAudio.duration
              : 0,
          );
        } catch {
          usePlayerStore.getState().setNeedsInteraction(true);
          toast.error("Browser blocked playback. Press play to continue.");
        }
      }
    };

    const onError = () => {
      toast.error("Playback failed. Try another track.");
      usePlayerStore.getState().pause();
    };

    const onVolumeChange = () => {
      usePlayerStore.getState().setMuted(audio.muted);
      usePlayerStore.getState().setVolume(audio.volume);
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);
    audio.addEventListener("volumechange", onVolumeChange);

    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
      audio.removeEventListener("volumechange", onVolumeChange);
    };
  }, []);

  useEffect(() => {
    const audio = getAudio();

    if (!audio) {
      return;
    }

    audio.volume = volume;
    audio.muted = isMuted;
    audio.playbackRate = playbackRate;
  }, [isMuted, playbackRate, volume]);

  useEffect(() => {
    const audio = getAudio();

    if (!audio) {
      return;
    }

    if (!currentSong) {
      clearAudioSource();
      countedSongRef.current = null;
      return;
    }

    if (audio.dataset.songId !== currentSong.id) {
      loadSongIntoAudio(currentSong);
      usePlayerStore.getState().updateCurrentTime(0);
      usePlayerStore.getState().setDuration(0);
      countedSongRef.current = null;
    }
  }, [currentSong]);

  return <>{children}</>;
}

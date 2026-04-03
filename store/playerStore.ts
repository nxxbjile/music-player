"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { SerializedSong } from "@/lib/types";

type PlayerState = {
  currentSong: SerializedSong | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  needsInteraction: boolean;
  playbackRate: 0.5 | 1 | 1.25 | 1.5 | 2;
  play: (song: SerializedSong) => void;
  pause: () => void;
  resume: () => void;
  seek: (seconds: number) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  setMuted: (isMuted: boolean) => void;
  setPlaybackRate: (rate: PlayerState["playbackRate"]) => void;
  updateCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  setNeedsInteraction: (needsInteraction: boolean) => void;
};

export const usePlayerStore = create<PlayerState>()(
  persist(
    (set, get) => ({
      currentSong: null,
      isPlaying: false,
      currentTime: 0,
      duration: 0,
      volume: 0.85,
      isMuted: false,
      needsInteraction: false,
      playbackRate: 1,
      play: (song) =>
        set({
          currentSong: song,
          isPlaying: true,
          currentTime: 0,
          duration: 0,
          needsInteraction: false,
        }),
      pause: () => set({ isPlaying: false }),
      resume: () => {
        if (!get().currentSong) return;
        set({ isPlaying: true, needsInteraction: false });
      },
      seek: (seconds) =>
        set({
          currentTime: Math.max(0, seconds),
        }),
      setVolume: (volume) =>
        set({
          volume: Math.min(1, Math.max(0, volume)),
          isMuted: volume <= 0,
        }),
      toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),
      setMuted: (isMuted) => set({ isMuted }),
      setPlaybackRate: (playbackRate) => set({ playbackRate }),
      updateCurrentTime: (currentTime) =>
        set({
          currentTime,
        }),
      setDuration: (duration) =>
        set({
          duration: Number.isFinite(duration) ? duration : 0,
        }),
      setNeedsInteraction: (needsInteraction) =>
        set({
          needsInteraction,
          isPlaying: needsInteraction ? false : get().isPlaying,
        }),
    }),
    {
      name: "pulse-room-player",
      partialize: (state) => ({
        volume: state.volume,
        isMuted: state.isMuted,
      }),
    },
  ),
);

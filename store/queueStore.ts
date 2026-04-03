"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { SerializedSong } from "@/lib/types";
import { usePlayerStore } from "@/store/playerStore";

type PlayMode = "normal" | "shuffle" | "loop-one" | "loop-list";

type QueueState = {
  queue: SerializedSong[];
  shuffledQueue: SerializedSong[];
  currentIndex: number;
  playMode: PlayMode;
  setQueue: (songs: SerializedSong[], startIndex?: number) => void;
  next: () => SerializedSong | null;
  previous: () => SerializedSong | null;
  cyclePlayMode: () => void;
  toggleShuffle: () => SerializedSong | null;
  addToQueue: (song: SerializedSong) => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;
  reorderQueue: (from: number, to: number) => void;
};

function shuffleSongs(songs: SerializedSong[]) {
  const next = [...songs];

  for (let index = next.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [next[index], next[swapIndex]] = [next[swapIndex]!, next[index]!];
  }

  return next;
}

function arrayMove<T>(items: T[], from: number, to: number) {
  const next = [...items];
  const [item] = next.splice(from, 1);

  if (item === undefined) {
    return items;
  }

  next.splice(to, 0, item);
  return next;
}

function getActiveQueue(state: Pick<QueueState, "queue" | "shuffledQueue" | "playMode">) {
  return state.playMode === "shuffle" ? state.shuffledQueue : state.queue;
}

export const useQueueStore = create<QueueState>()(
  persist(
    (set, get) => ({
      queue: [],
      shuffledQueue: [],
      currentIndex: 0,
      playMode: "normal",
      setQueue: (songs, startIndex = 0) => {
        const safeIndex = Math.max(0, Math.min(startIndex, songs.length - 1));
        const currentSong = songs[safeIndex] ?? null;
        const rest = currentSong
          ? songs.filter((song) => song.id !== currentSong.id)
          : songs;
        const shuffledQueue = currentSong
          ? [currentSong, ...shuffleSongs(rest)]
          : shuffleSongs(songs);

        set({
          queue: songs,
          shuffledQueue,
          currentIndex:
            get().playMode === "shuffle"
              ? 0
              : safeIndex < 0
                ? 0
                : safeIndex,
        });
      },
      next: () => {
        const state = get();
        const activeQueue = getActiveQueue(state);

        if (activeQueue.length === 0) {
          return null;
        }

        let nextIndex = state.currentIndex + 1;

        if (nextIndex >= activeQueue.length) {
          if (state.playMode === "loop-list" || state.playMode === "shuffle") {
            nextIndex = 0;
          } else {
            return null;
          }
        }

        set({ currentIndex: nextIndex });
        return activeQueue[nextIndex] ?? null;
      },
      previous: () => {
        const state = get();
        const activeQueue = getActiveQueue(state);

        if (activeQueue.length === 0) {
          return null;
        }

        let previousIndex = state.currentIndex - 1;

        if (previousIndex < 0) {
          if (state.playMode === "loop-list" || state.playMode === "shuffle") {
            previousIndex = activeQueue.length - 1;
          } else {
            previousIndex = 0;
          }
        }

        set({ currentIndex: previousIndex });
        return activeQueue[previousIndex] ?? null;
      },
      cyclePlayMode: () =>
        set((state) => {
          if (state.playMode === "normal" || state.playMode === "shuffle") {
            return { playMode: "loop-list" as const };
          }

          if (state.playMode === "loop-list") {
            return { playMode: "loop-one" as const };
          }

          return { playMode: "normal" as const };
        }),
      toggleShuffle: () => {
        const state = get();
        const currentSong = usePlayerStore.getState().currentSong;

        if (state.playMode === "shuffle") {
          const queueIndex = currentSong
            ? state.queue.findIndex((song) => song.id === currentSong.id)
            : 0;

          set({
            playMode: "normal",
            currentIndex: Math.max(queueIndex, 0),
          });

          return currentSong ?? state.queue[Math.max(queueIndex, 0)] ?? null;
        }

        const rest = currentSong
          ? state.queue.filter((song) => song.id !== currentSong.id)
          : state.queue;
        const shuffledQueue = currentSong
          ? [currentSong, ...shuffleSongs(rest)]
          : shuffleSongs(state.queue);

        set({
          playMode: "shuffle",
          shuffledQueue,
          currentIndex: 0,
        });

        return currentSong ?? shuffledQueue[0] ?? null;
      },
      addToQueue: (song) =>
        set((state) => {
          const queue = [...state.queue, song];
          const shuffledQueue =
            state.playMode === "shuffle"
              ? [...state.shuffledQueue, song]
              : queue;

          return {
            queue,
            shuffledQueue,
          };
        }),
      removeFromQueue: (index) =>
        set((state) => {
          const activeQueue = getActiveQueue(state);

          if (index < 0 || index >= activeQueue.length) {
            return state;
          }

          const removedSong = activeQueue[index];

          if (!removedSong) {
            return state;
          }

          const nextActive = activeQueue.filter((_, itemIndex) => itemIndex !== index);
          const nextQueue = state.queue.filter((song) => song.id !== removedSong.id);

          if (state.playMode === "shuffle") {
            return {
              queue: nextQueue,
              shuffledQueue: nextActive,
              currentIndex: Math.max(
                0,
                Math.min(state.currentIndex, nextActive.length - 1),
              ),
            };
          }

          return {
            queue: nextQueue,
            shuffledQueue: nextQueue,
            currentIndex: Math.max(
              0,
              Math.min(state.currentIndex, nextQueue.length - 1),
            ),
          };
        }),
      clearQueue: () =>
        set({
          queue: [],
          shuffledQueue: [],
          currentIndex: 0,
          playMode: "normal",
        }),
      reorderQueue: (from, to) =>
        set((state) => {
          const activeQueue = getActiveQueue(state);
          const reordered = arrayMove(activeQueue, from, to);
          const currentSong = usePlayerStore.getState().currentSong;
          const currentIndex = currentSong
            ? reordered.findIndex((song) => song.id === currentSong.id)
            : Math.max(0, Math.min(to, reordered.length - 1));

          if (state.playMode === "shuffle") {
            return {
              shuffledQueue: reordered,
              currentIndex: Math.max(currentIndex, 0),
            };
          }

          return {
            queue: reordered,
            shuffledQueue: reordered,
            currentIndex: Math.max(currentIndex, 0),
          };
        }),
    }),
    {
      name: "pulse-room-queue",
      partialize: (state) => ({
        playMode: state.playMode,
      }),
    },
  ),
);

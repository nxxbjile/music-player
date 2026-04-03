"use client";

import { useMemo } from "react";

import { usePlayerStore, useQueueStore } from "@/store";

export function useQueue() {
  const queue = useQueueStore((state) => state.queue);
  const shuffledQueue = useQueueStore((state) => state.shuffledQueue);
  const currentIndex = useQueueStore((state) => state.currentIndex);
  const playMode = useQueueStore((state) => state.playMode);
  const currentSong = usePlayerStore((state) => state.currentSong);

  const activeQueue = useMemo(
    () => (playMode === "shuffle" ? shuffledQueue : queue),
    [playMode, queue, shuffledQueue],
  );

  return {
    queue,
    shuffledQueue,
    activeQueue,
    currentIndex,
    currentSong,
    playMode,
    setQueue: useQueueStore((state) => state.setQueue),
    next: useQueueStore((state) => state.next),
    previous: useQueueStore((state) => state.previous),
    cyclePlayMode: useQueueStore((state) => state.cyclePlayMode),
    toggleShuffle: useQueueStore((state) => state.toggleShuffle),
    addToQueue: useQueueStore((state) => state.addToQueue),
    removeFromQueue: useQueueStore((state) => state.removeFromQueue),
    clearQueue: useQueueStore((state) => state.clearQueue),
    reorderQueue: useQueueStore((state) => state.reorderQueue),
  };
}

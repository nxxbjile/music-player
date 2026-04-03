"use client";

import { useEffect } from "react";

import { getAudio, loadSongIntoAudio } from "@/lib/audio";
import type { SerializedSong } from "@/lib/types";
import { usePlayerStore, useQueueStore, useUIStore } from "@/store";

export function usePlayer() {
  const currentSong = usePlayerStore((state) => state.currentSong);
  const isPlaying = usePlayerStore((state) => state.isPlaying);
  const currentTime = usePlayerStore((state) => state.currentTime);
  const duration = usePlayerStore((state) => state.duration);
  const volume = usePlayerStore((state) => state.volume);
  const isMuted = usePlayerStore((state) => state.isMuted);
  const needsInteraction = usePlayerStore((state) => state.needsInteraction);
  const playbackRate = usePlayerStore((state) => state.playbackRate);
  const playMode = useQueueStore((state) => state.playMode);
  const currentIndex = useQueueStore((state) => state.currentIndex);
  const queue = useQueueStore((state) => state.queue);
  const shuffledQueue = useQueueStore((state) => state.shuffledQueue);

  const play = usePlayerStore((state) => state.play);
  const pauseState = usePlayerStore((state) => state.pause);
  const resumeState = usePlayerStore((state) => state.resume);
  const seekState = usePlayerStore((state) => state.seek);
  const setVolumeState = usePlayerStore((state) => state.setVolume);
  const toggleMuteState = usePlayerStore((state) => state.toggleMute);
  const setPlaybackRateState = usePlayerStore((state) => state.setPlaybackRate);
  const setNeedsInteraction = usePlayerStore((state) => state.setNeedsInteraction);

  const setQueue = useQueueStore((state) => state.setQueue);
  const nextInQueue = useQueueStore((state) => state.next);
  const previousInQueue = useQueueStore((state) => state.previous);
  const cyclePlayMode = useQueueStore((state) => state.cyclePlayMode);
  const toggleShuffle = useQueueStore((state) => state.toggleShuffle);
  const addToQueue = useQueueStore((state) => state.addToQueue);
  const removeFromQueue = useQueueStore((state) => state.removeFromQueue);
  const clearQueue = useQueueStore((state) => state.clearQueue);
  const reorderQueue = useQueueStore((state) => state.reorderQueue);
  const toggleExpanded = useUIStore((state) => state.togglePlayerExpanded);

  useEffect(() => {
    const audio = getAudio();

    if (!audio) {
      return;
    }

    audio.volume = volume;
    audio.muted = isMuted;
    audio.playbackRate = playbackRate;
  }, [isMuted, playbackRate, volume]);

  async function startPlayback(song: SerializedSong, resetTime = true) {
    const audio = loadSongIntoAudio(song);

    if (!audio) {
      return false;
    }

    const isNewSong = usePlayerStore.getState().currentSong?.id !== song.id;

    if (isNewSong) {
      usePlayerStore.setState({
        currentSong: song,
        currentTime: 0,
        duration: 0,
        isPlaying: false,
        needsInteraction: false,
      });
    }

    if (resetTime) {
      audio.currentTime = 0;
    }

    try {
      await audio.play();
      if (isNewSong) {
        play(song);
      } else {
        resumeState();
      }
      usePlayerStore.getState().setDuration(
        Number.isFinite(audio.duration) && audio.duration > 0
          ? audio.duration
          : 0,
      );
      setNeedsInteraction(false);
      return true;
    } catch {
      usePlayerStore.setState({
        currentSong: song,
        isPlaying: false,
        currentTime: resetTime ? 0 : usePlayerStore.getState().currentTime,
        needsInteraction: true,
      });
      return false;
    }
  }

  function playSong(song: SerializedSong, songs?: SerializedSong[], startIndex?: number) {
    if (songs) {
      setQueue(songs, startIndex ?? songs.findIndex((item) => item.id === song.id));
    }

    if (currentSong?.id === song.id) {
      void startPlayback(song, false);
      return;
    }

    void startPlayback(song);
  }

  function togglePlayPause() {
    if (!currentSong) {
      const activeQueue =
        playMode === "shuffle" ? shuffledQueue : queue;
      const fallbackSong = activeQueue[currentIndex];

      if (fallbackSong) {
        void startPlayback(fallbackSong);
      }
      return;
    }

    if (isPlaying) {
      pauseState();
      return;
    }

    void startPlayback(currentSong, false);
  }

  function pause() {
    const audio = getAudio();

    if (audio) {
      audio.pause();
    }

    pauseState();
  }

  function resume() {
    if (!currentSong) {
      return;
    }

    void startPlayback(currentSong, false);
  }

  function seek(seconds: number) {
    const audio = getAudio();

    if (audio) {
      audio.currentTime = seconds;
    }

    seekState(seconds);
  }

  function setVolume(volumeValue: number) {
    const audio = getAudio();

    if (audio) {
      audio.volume = volumeValue;
    }

    setVolumeState(volumeValue);
  }

  function toggleMute() {
    const audio = getAudio();
    const nextMuted = !usePlayerStore.getState().isMuted;

    if (audio) {
      audio.muted = nextMuted;
    }

    toggleMuteState();
  }

  function setPlaybackRate(rate: 0.5 | 1 | 1.25 | 1.5 | 2) {
    const audio = getAudio();

    if (audio) {
      audio.playbackRate = rate;
    }

    setPlaybackRateState(rate);
  }

  function next() {
    const nextSong = nextInQueue();

    if (!nextSong) {
      pauseState();
      seek(0);
      return null;
    }

    void startPlayback(nextSong);
    return nextSong;
  }

  function previous() {
    const audio = getAudio();

    if (audio && audio.currentTime > 3) {
      seek(0);
      return currentSong;
    }

    const previousSong = previousInQueue();

    if (!previousSong) {
      seek(0);
      return null;
    }

    void startPlayback(previousSong);
    return previousSong;
  }

  function playSongs(songs: SerializedSong[], startIndex = 0) {
    if (!songs.length) {
      return;
    }

    setQueue(songs, startIndex);
    void startPlayback(songs[startIndex]!);
  }

  function jumpToQueueIndex(index: number) {
    const activeQueue = useQueueStore.getState().playMode === "shuffle"
      ? useQueueStore.getState().shuffledQueue
      : useQueueStore.getState().queue;
    const song = activeQueue[index];

    if (!song) {
      return;
    }

    useQueueStore.setState({ currentIndex: index });
    void startPlayback(song);
  }

  return {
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
    playSong,
    playSongs,
    togglePlayPause,
    pause,
    resume,
    seek,
    setVolume,
    toggleMute,
    setPlaybackRate,
    next,
    previous,
    cyclePlayMode,
    toggleShuffle,
    addToQueue,
    setQueue,
    removeFromQueue,
    clearQueue,
    reorderQueue,
    jumpToQueueIndex,
    toggleExpanded,
  };
}

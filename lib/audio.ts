import type { SerializedSong } from "@/lib/types";

let audioEl: HTMLAudioElement | null = null;

export function getAudio() {
  if (!audioEl && typeof window !== "undefined") {
    audioEl = new Audio();
    audioEl.preload = "metadata";
  }

  return audioEl;
}

export function loadSongIntoAudio(song: SerializedSong) {
  const audio = getAudio();

  if (!audio) {
    return null;
  }

  if (audio.dataset.songId !== song.id) {
    audio.src = `/api/stream/${song.id}`;
    audio.dataset.songId = song.id;
    audio.load();
  }

  return audio;
}

export function clearAudioSource() {
  const audio = getAudio();

  if (!audio) {
    return;
  }

  audio.pause();
  audio.removeAttribute("src");
  delete audio.dataset.songId;
  audio.load();
}

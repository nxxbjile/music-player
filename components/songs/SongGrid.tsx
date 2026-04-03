"use client";

import type { SerializedPlaylist, SerializedSong } from "@/lib/types";
import { SongCard } from "@/components/songs/SongCard";

type SongGridProps = {
  songs: SerializedSong[];
  playlistOptions?: SerializedPlaylist[];
  canEdit?: boolean;
  onDelete?: (song: SerializedSong) => void;
};

export function SongGrid({
  songs,
  playlistOptions,
  canEdit,
  onDelete,
}: SongGridProps) {
  if (!songs.length) {
    return (
      <div className="surface p-8 text-center text-sm text-muted-foreground">
        No songs found.
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {songs.map((song) => (
        <SongCard
          key={song.id}
          song={song}
          queue={songs}
          playlistOptions={playlistOptions}
          canEdit={canEdit}
          onDelete={onDelete ? () => onDelete(song) : undefined}
        />
      ))}
    </div>
  );
}

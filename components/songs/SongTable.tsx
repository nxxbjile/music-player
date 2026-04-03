"use client";

import Image from "next/image";
import { Eye, EyeOff, Pencil, Play, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { usePlayer } from "@/hooks/usePlayer";
import type { SerializedSong } from "@/lib/types";
import { formatDuration } from "@/lib/utils";

type SongTableProps = {
  songs: SerializedSong[];
  onDelete?: (songId: string) => void;
  onToggleVisibility?: (songId: string, isPublic: boolean) => void;
  onEdit?: (song: SerializedSong) => void;
};

export function SongTable({
  songs,
  onDelete,
  onToggleVisibility,
  onEdit,
}: SongTableProps) {
  const { playSong } = usePlayer();

  if (!songs.length) {
    return (
      <div className="surface p-8 text-center text-sm text-muted-foreground">
        No uploads yet.
      </div>
    );
  }

  return (
    <div className="surface overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="border-b bg-secondary/40 text-left text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Track</th>
              <th className="px-4 py-3 font-medium">Author</th>
              <th className="px-4 py-3 font-medium">Duration</th>
              <th className="px-4 py-3 font-medium">Plays</th>
              <th className="px-4 py-3 font-medium">Visibility</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {songs.map((song) => (
              <tr key={song.id} className="border-b last:border-b-0">
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className="relative h-12 w-12 overflow-hidden rounded-2xl bg-secondary">
                      {song.coverUrl ? (
                        <Image src={song.coverUrl} alt={song.title} fill className="object-cover" />
                      ) : null}
                    </div>
                    <div>
                      <p className="font-medium">{song.title}</p>
                      <p className="text-xs text-muted-foreground">{song.genre ?? "Uncategorized"}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4">
                  {typeof song.author === "object" && song.author ? song.author.name : "Independent"}
                </td>
                <td className="px-4 py-4">{formatDuration(song.durationSeconds)}</td>
                <td className="px-4 py-4">{song.playCount}</td>
                <td className="px-4 py-4">
                  {onToggleVisibility ? (
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={song.isPublic}
                        onCheckedChange={(checked) => onToggleVisibility(song.id, checked)}
                      />
                      {song.isPublic ? (
                        <Eye className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                  ) : (
                    <span>{song.isPublic ? "Public" : "Private"}</span>
                  )}
                </td>
                <td className="px-4 py-4">
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="ghost" size="icon" onClick={() => playSong(song, songs, songs.findIndex((item) => item.id === song.id))}>
                      <Play className="h-4 w-4" />
                    </Button>
                    {onEdit ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => onEdit(song)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    ) : null}
                    {onDelete ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => onDelete(song.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

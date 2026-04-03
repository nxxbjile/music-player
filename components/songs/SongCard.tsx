"use client";

import Image from "next/image";
import Link from "next/link";
import { ListPlus, Music2, Play, PlusCircle } from "lucide-react";
import { toast } from "sonner";

import { addSongToPlaylist } from "@/app/actions/playlist.actions";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { usePlayer } from "@/hooks/usePlayer";
import type { SerializedPlaylist, SerializedSong } from "@/lib/types";
import { formatDuration } from "@/lib/utils";
import { SongOptionsMenu } from "@/components/songs/SongOptionsMenu";

type SongCardProps = {
  song: SerializedSong;
  playlistOptions?: SerializedPlaylist[];
  queue?: SerializedSong[];
  canEdit?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
};

export function SongCard({
  song,
  playlistOptions = [],
  queue,
  canEdit = false,
  onEdit,
  onDelete,
}: SongCardProps) {
  const { playSong, addToQueue } = usePlayer();

  async function handleAddToPlaylist(playlistId: string) {
    const result = await addSongToPlaylist(playlistId, song.id);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success(`Added "${song.title}" to playlist`);
  }

  return (
    <Card className="group overflow-hidden">
      <div className="relative aspect-square overflow-hidden rounded-t-[1.75rem]">
        {song.coverUrl ? (
          <Image src={song.coverUrl} alt={song.title} fill className="object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center bg-secondary">
            <Music2 className="h-8 w-8 text-muted-foreground" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <Button
            type="button"
            size="icon"
            onClick={() => playSong(song, queue, queue?.findIndex((item) => item.id === song.id))}
          >
            <Play className="h-4 w-4" />
          </Button>
          <Badge variant="secondary">{formatDuration(song.durationSeconds)}</Badge>
        </div>
      </div>
      <CardContent className="space-y-4 p-5">
        <div className="space-y-1">
          <p className="truncate font-semibold">{song.title}</p>
          {typeof song.author === "object" && song.author ? (
            <Link href={`/authors/${song.author.id}`} className="text-sm text-muted-foreground hover:text-foreground">
              {song.author.name}
            </Link>
          ) : (
            <p className="text-sm text-muted-foreground">Independent</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Badge>{song.playCount} plays</Badge>
          {song.genre ? <Badge variant="accent">{song.genre}</Badge> : null}
        </div>

        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => addToQueue(song)}>
            <ListPlus className="mr-2 h-4 w-4" />
            Queue
          </Button>
          {playlistOptions.length ? (
            <Popover>
              <PopoverTrigger asChild>
                <Button type="button" variant="outline" size="sm">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Playlist
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="space-y-2">
                <p className="text-sm font-medium">Add to playlist</p>
                <div className="space-y-1">
                  {playlistOptions.map((playlist) => (
                    <button
                      key={playlist.id}
                      type="button"
                      className="w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-secondary"
                      onClick={() => void handleAddToPlaylist(playlist.id)}
                    >
                      {playlist.name}
                    </button>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          ) : null}
          <div className="ml-auto">
            <SongOptionsMenu canEdit={canEdit} onEdit={onEdit} onDelete={onDelete} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

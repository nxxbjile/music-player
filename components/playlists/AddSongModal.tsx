"use client";

import { useEffect, useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { addSongToPlaylist } from "@/app/actions/playlist.actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { SerializedSong } from "@/lib/types";

type AddSongModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  playlistId: string;
};

export function AddSongModal({
  open,
  onOpenChange,
  playlistId,
}: AddSongModalProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [songs, setSongs] = useState<SerializedSong[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setLoading(true);

      try {
        const response = await fetch(`/api/songs?search=${encodeURIComponent(query)}&limit=12`, {
          signal: controller.signal,
        });
        const payload = await response.json();
        setSongs(payload.data?.songs ?? []);
      } catch {
        setSongs([]);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [open, query]);

  async function handleAdd(songId: string) {
    const result = await addSongToPlaylist(playlistId, songId);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success("Song added to playlist.");
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add songs</DialogTitle>
          <DialogDescription>Search the public library and add tracks.</DialogDescription>
        </DialogHeader>

        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search songs..."
        />

        <div className="max-h-[360px] space-y-2 overflow-y-auto pr-1">
          {loading ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading songs...
            </div>
          ) : null}
          {songs.map((song) => (
            <div
              key={song.id}
              className="flex items-center justify-between rounded-2xl border px-4 py-3"
            >
              <div>
                <p className="font-medium">{song.title}</p>
                <p className="text-sm text-muted-foreground">
                  {typeof song.author === "object" && song.author
                    ? song.author.name
                    : "Independent"}
                </p>
              </div>
              <Button type="button" size="sm" onClick={() => void handleAdd(song.id)}>
                <Plus className="mr-2 h-4 w-4" />
                Add
              </Button>
            </div>
          ))}
          {!loading && !songs.length ? (
            <p className="text-sm text-muted-foreground">No songs found.</p>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}

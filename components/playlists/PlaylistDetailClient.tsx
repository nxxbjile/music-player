"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Play, Shuffle, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  removeSongFromPlaylist,
  reorderPlaylist,
} from "@/app/actions/playlist.actions";
import { AddSongModal } from "@/components/playlists/AddSongModal";
import { PlaylistModal } from "@/components/playlists/PlaylistModal";
import { Button } from "@/components/ui/button";
import { usePlayer } from "@/hooks/usePlayer";
import type { SerializedPlaylist, SerializedPlaylistSong } from "@/lib/types";
import { formatDuration } from "@/lib/utils";

function SortablePlaylistRow({
  item,
  canManage,
  onRemove,
}: {
  item: SerializedPlaylistSong;
  canManage: boolean;
  onRemove: (songId: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: item.song.id,
    disabled: !canManage,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="grid grid-cols-[auto_1fr_auto_auto] items-center gap-4 rounded-[1.5rem] border bg-background/40 px-4 py-3"
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        className="text-muted-foreground"
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <div>
        <p className="font-medium">{item.song.title}</p>
        <p className="text-sm text-muted-foreground">
          {typeof item.song.author === "object" && item.song.author
            ? item.song.author.name
            : "Independent"}
        </p>
      </div>
      <p className="text-sm text-muted-foreground">
        {formatDuration(item.song.durationSeconds)}
      </p>
      {canManage ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onRemove(item.song.id)}
        >
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>
      ) : null}
    </div>
  );
}

export function PlaylistDetailClient({
  playlist,
  canManage,
}: {
  playlist: SerializedPlaylist;
  canManage: boolean;
}) {
  const router = useRouter();
  const { playSongs, setQueue, toggleShuffle } = usePlayer();
  const [playlistModalOpen, setPlaylistModalOpen] = useState(false);
  const [addSongModalOpen, setAddSongModalOpen] = useState(false);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const orderedSongs = useMemo(
    () => [...playlist.songs].sort((a, b) => a.position - b.position),
    [playlist.songs],
  );
  const songQueue = orderedSongs.map((item) => item.song);

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (!canManage || !over || active.id === over.id) {
      return;
    }

    const oldIndex = orderedSongs.findIndex((item) => item.song.id === active.id);
    const newIndex = orderedSongs.findIndex((item) => item.song.id === over.id);

    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

    const result = await reorderPlaylist(
      playlist.id,
      String(active.id),
      newIndex,
    );

    if (result.error) {
      toast.error(result.error);
      return;
    }

    router.refresh();
  }

  async function handleRemove(songId: string) {
    const result = await removeSongFromPlaylist(playlist.id, songId);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success("Song removed.");
    router.refresh();
  }

  return (
    <div className="page-shell">
      <section className="surface grid gap-6 p-6 lg:grid-cols-[280px_1fr]">
        <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-secondary">
          {playlist.coverUrl ? (
            <Image src={playlist.coverUrl} alt={playlist.name} fill className="object-cover" />
          ) : null}
        </div>
        <div className="flex flex-col justify-between gap-6">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">
              {playlist.isPublic ? "Public playlist" : "Private playlist"}
            </p>
            <h1 className="mt-2 font-[var(--font-heading)] text-4xl font-semibold">
              {playlist.name}
            </h1>
            <p className="mt-3 max-w-2xl text-muted-foreground">
              {playlist.description || "A custom sequence built from your library."}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button type="button" onClick={() => playSongs(songQueue, 0)}>
              <Play className="mr-2 h-4 w-4" />
              Play all
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setQueue(songQueue, 0);
                toggleShuffle();
                playSongs(songQueue, 0);
              }}
            >
              <Shuffle className="mr-2 h-4 w-4" />
              Shuffle play
            </Button>
            {canManage ? (
              <>
                <Button type="button" variant="outline" onClick={() => setAddSongModalOpen(true)}>
                  Add songs
                </Button>
                <Button type="button" variant="outline" onClick={() => setPlaylistModalOpen(true)}>
                  Edit playlist
                </Button>
              </>
            ) : null}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="section-title">Tracks</h2>
        </div>

        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext
            items={orderedSongs.map((item) => item.song.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-3">
              {orderedSongs.map((item) => (
                <SortablePlaylistRow
                  key={item.song.id}
                  item={item}
                  canManage={canManage}
                  onRemove={handleRemove}
                />
              ))}
              {!orderedSongs.length ? (
                <div className="surface p-8 text-sm text-muted-foreground">
                  No songs in this playlist yet.
                </div>
              ) : null}
            </div>
          </SortableContext>
        </DndContext>
      </section>

      <PlaylistModal
        open={playlistModalOpen}
        onOpenChange={setPlaylistModalOpen}
        playlist={playlist}
      />
      <AddSongModal
        open={addSongModalOpen}
        onOpenChange={setAddSongModalOpen}
        playlistId={playlist.id}
      />
    </div>
  );
}

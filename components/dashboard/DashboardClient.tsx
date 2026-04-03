"use client";

import { useState } from "react";
import { BarChart3, Disc3, Flame, ListPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { deleteSong, updateSong } from "@/app/actions/song.actions";
import { PlaylistModal } from "@/components/playlists/PlaylistModal";
import { PlaylistCard } from "@/components/playlists/PlaylistCard";
import { EditSongModal } from "@/components/songs/EditSongModal";
import { SongTable } from "@/components/songs/SongTable";
import { UploadForm } from "@/components/songs/UploadForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type {
  DashboardStats,
  SerializedAuthor,
  SerializedPlaylist,
  SerializedSong,
} from "@/lib/types";

type DashboardClientProps = {
  stats: DashboardStats;
  songs: SerializedSong[];
  authors: SerializedAuthor[];
  playlists: SerializedPlaylist[];
};

export function DashboardClient({
  stats,
  songs,
  authors,
  playlists,
}: DashboardClientProps) {
  const router = useRouter();
  const [playlistModalOpen, setPlaylistModalOpen] = useState(false);
  const [editingSong, setEditingSong] = useState<SerializedSong | null>(null);

  async function handleDeleteSong(songId: string) {
    const result = await deleteSong(songId);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success("Song deleted.");
    router.refresh();
  }

  async function handleToggleVisibility(songId: string, isPublic: boolean) {
    const result = await updateSong(songId, { isPublic });

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success(`Song is now ${isPublic ? "public" : "private"}.`);
    router.refresh();
  }

  const statCards = [
    {
      title: "Total songs",
      value: stats.totalSongs,
      icon: Disc3,
    },
    {
      title: "Total plays",
      value: stats.totalPlays,
      icon: Flame,
    },
    {
      title: "Playlists",
      value: stats.totalPlaylists,
      icon: ListPlus,
    },
    {
      title: "Most played",
      value: stats.mostPlayedSong?.title ?? "None yet",
      icon: BarChart3,
    },
  ];

  return (
    <div className="page-shell">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-base">{card.title}</CardTitle>
                <Icon className="h-5 w-5 text-primary" />
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-semibold">{card.value}</p>
              </CardContent>
            </Card>
          );
        })}
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="section-title">My songs</h2>
          <p className="text-sm text-muted-foreground">
            Manage visibility, monitor play counts, and prune uploads.
          </p>
        </div>
        <SongTable
          songs={songs}
          onDelete={handleDeleteSong}
          onToggleVisibility={handleToggleVisibility}
          onEdit={setEditingSong}
        />
      </section>

      <section>
        <UploadForm authors={authors} />
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="section-title">My playlists</h2>
            <p className="text-sm text-muted-foreground">
              Pin quick sets you can reuse from the library or the player.
            </p>
          </div>
          <button
            type="button"
            className="rounded-2xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            onClick={() => setPlaylistModalOpen(true)}
          >
            Create playlist
          </button>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {playlists.map((playlist) => (
            <PlaylistCard key={playlist.id} playlist={playlist} />
          ))}
          {!playlists.length ? (
            <div className="surface p-8 text-sm text-muted-foreground">
              No playlists yet.
            </div>
          ) : null}
        </div>
      </section>

      <PlaylistModal
        open={playlistModalOpen}
        onOpenChange={setPlaylistModalOpen}
      />
      <EditSongModal
        open={Boolean(editingSong)}
        onOpenChange={(open) => {
          if (!open) {
            setEditingSong(null);
          }
        }}
        song={editingSong}
        authors={authors}
      />
    </div>
  );
}

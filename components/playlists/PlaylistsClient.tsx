"use client";

import { useMemo, useState } from "react";

import { PlaylistCard } from "@/components/playlists/PlaylistCard";
import { PlaylistModal } from "@/components/playlists/PlaylistModal";
import { Button } from "@/components/ui/button";
import type { SerializedPlaylist } from "@/lib/types";

export function PlaylistsClient({
  ownPlaylists,
  publicPlaylists,
  canCreate,
}: {
  ownPlaylists: SerializedPlaylist[];
  publicPlaylists: SerializedPlaylist[];
  canCreate: boolean;
}) {
  const [open, setOpen] = useState(false);
  const otherPublicPlaylists = useMemo(
    () =>
      publicPlaylists.filter(
        (playlist) => !ownPlaylists.some((owned) => owned.id === playlist.id),
      ),
    [ownPlaylists, publicPlaylists],
  );

  return (
    <div className="page-shell">
      <section className="flex items-center justify-between gap-4">
        <div>
          <h1 className="section-title">Playlists</h1>
          <p className="text-sm text-muted-foreground">
            Your sets plus public collections from the shared library.
          </p>
        </div>
        {canCreate ? (
          <Button type="button" onClick={() => setOpen(true)}>
            Create playlist
          </Button>
        ) : null}
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="section-title">Your playlists</h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {ownPlaylists.map((playlist) => (
            <PlaylistCard key={playlist.id} playlist={playlist} />
          ))}
          {!ownPlaylists.length ? (
            <div className="surface p-8 text-sm text-muted-foreground">
              No playlists yet.
            </div>
          ) : null}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="section-title">Public playlists</h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {otherPublicPlaylists.map((playlist) => (
            <PlaylistCard key={playlist.id} playlist={playlist} />
          ))}
          {!otherPublicPlaylists.length ? (
            <div className="surface p-8 text-sm text-muted-foreground">
              No public playlists available.
            </div>
          ) : null}
        </div>
      </section>

      <PlaylistModal open={open} onOpenChange={setOpen} />
    </div>
  );
}

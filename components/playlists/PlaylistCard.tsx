"use client";

import Image from "next/image";
import Link from "next/link";
import { ListMusic } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { SerializedPlaylist } from "@/lib/types";

export function PlaylistCard({ playlist }: { playlist: SerializedPlaylist }) {
  return (
    <Link href={`/playlists/${playlist.id}`}>
      <Card className="overflow-hidden transition hover:-translate-y-1 hover:shadow-glow">
        <div className="relative aspect-square overflow-hidden rounded-t-[1.75rem] bg-secondary">
          {playlist.coverUrl ? (
            <Image src={playlist.coverUrl} alt={playlist.name} fill className="object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center">
              <ListMusic className="h-8 w-8 text-muted-foreground" />
            </div>
          )}
        </div>
        <CardContent className="space-y-2 p-5">
          <div className="flex items-start justify-between gap-3">
            <p className="text-lg font-semibold">{playlist.name}</p>
            <Badge>{playlist.songs.length}</Badge>
          </div>
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {playlist.description || "A custom playlist for your queue."}
          </p>
          <Badge variant={playlist.isPublic ? "default" : "secondary"}>
            {playlist.isPublic ? "Public" : "Private"}
          </Badge>
        </CardContent>
      </Card>
    </Link>
  );
}

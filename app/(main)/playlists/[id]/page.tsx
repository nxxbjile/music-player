import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";

import { getPlaylistById } from "@/app/actions/playlist.actions";
import { PlaylistDetailClient } from "@/components/playlists/PlaylistDetailClient";

export default async function PlaylistDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const [{ userId }, playlistResult] = await Promise.all([
    auth(),
    getPlaylistById(params.id),
  ]);

  if (!playlistResult.data) {
    notFound();
  }

  const ownerClerkId =
    typeof playlistResult.data.owner === "object" ? playlistResult.data.owner.clerkId : null;

  return (
    <PlaylistDetailClient
      playlist={playlistResult.data}
      canManage={Boolean(userId && ownerClerkId === userId)}
    />
  );
}

import { auth } from "@clerk/nextjs/server";

import {
  getPlaylistsByUser,
  getPublicPlaylists,
} from "@/app/actions/playlist.actions";
import { PlaylistsClient } from "@/components/playlists/PlaylistsClient";

export default async function PlaylistsPage() {
  const [{ userId }, ownPlaylistsResult, publicPlaylistsResult] = await Promise.all([
    auth(),
    getPlaylistsByUser(),
    getPublicPlaylists(),
  ]);

  return (
    <PlaylistsClient
      ownPlaylists={ownPlaylistsResult.data ?? []}
      publicPlaylists={publicPlaylistsResult.data ?? []}
      canCreate={Boolean(userId)}
    />
  );
}

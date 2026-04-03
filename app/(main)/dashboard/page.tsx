import { getAuthors } from "@/app/actions/author.actions";
import { getPlaylistsByUser } from "@/app/actions/playlist.actions";
import { getSongsByUser } from "@/app/actions/song.actions";
import { getDashboardStats } from "@/app/actions/user.actions";
import { DashboardClient } from "@/components/dashboard/DashboardClient";

export default async function DashboardPage() {
  const [statsResult, songsResult, authorsResult, playlistsResult] =
    await Promise.all([
      getDashboardStats(),
      getSongsByUser(),
      getAuthors(),
      getPlaylistsByUser(),
    ]);

  return (
    <DashboardClient
      stats={
        statsResult.data ?? {
          totalSongs: 0,
          totalPlays: 0,
          totalPlaylists: 0,
          mostPlayedSong: null,
        }
      }
      songs={songsResult.data ?? []}
      authors={authorsResult.data ?? []}
      playlists={playlistsResult.data ?? []}
    />
  );
}

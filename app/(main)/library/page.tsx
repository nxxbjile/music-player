import { getPlaylistsByUser } from "@/app/actions/playlist.actions";
import { getAuthors } from "@/app/actions/author.actions";
import { getPublicSongs } from "@/app/actions/song.actions";
import { LibraryBrowser } from "@/components/songs/LibraryBrowser";

export default async function LibraryPage({
  searchParams,
}: {
  searchParams?: {
    search?: string;
    genre?: string;
    authorId?: string;
  };
}) {
  const [songsResult, authorsResult, playlistsResult] = await Promise.all([
    getPublicSongs({
      search: searchParams?.search ?? "",
      genre: searchParams?.genre ?? "",
      authorId: searchParams?.authorId ?? "",
      page: 1,
      limit: 12,
    }),
    getAuthors(),
    getPlaylistsByUser(),
  ]);

  return (
    <LibraryBrowser
      initialSongs={songsResult.data?.songs ?? []}
      initialHasMore={songsResult.data?.hasMore ?? false}
      initialSearch={searchParams?.search ?? ""}
      initialGenre={searchParams?.genre ?? ""}
      initialAuthorId={searchParams?.authorId ?? ""}
      authors={authorsResult.data ?? []}
      playlists={playlistsResult.data ?? []}
    />
  );
}

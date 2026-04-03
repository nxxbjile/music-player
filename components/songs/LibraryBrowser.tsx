"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Grid2x2, List } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SongGrid } from "@/components/songs/SongGrid";
import { SongTable } from "@/components/songs/SongTable";
import { useDebounce } from "@/hooks/useDebounce";
import type { SerializedAuthor, SerializedPlaylist, SerializedSong } from "@/lib/types";

type LibraryBrowserProps = {
  initialSongs: SerializedSong[];
  initialHasMore: boolean;
  initialSearch: string;
  initialGenre: string;
  initialAuthorId: string;
  authors: SerializedAuthor[];
  playlists: SerializedPlaylist[];
};

const genreOptions = [
  "All",
  "Pop",
  "Hip-Hop",
  "Rock",
  "Ambient",
  "EDM",
  "Classical",
  "Jazz",
  "Lo-fi",
];

export function LibraryBrowser({
  initialSongs,
  initialHasMore,
  initialSearch,
  initialGenre,
  initialAuthorId,
  authors,
  playlists,
}: LibraryBrowserProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [songs, setSongs] = useState(initialSongs);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [page, setPage] = useState(1);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState(initialSearch);
  const [genre, setGenre] = useState(initialGenre);
  const [authorId, setAuthorId] = useState(initialAuthorId);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const debouncedSearch = useDebounce(search, 300);

  const queryKey = useMemo(
    () => JSON.stringify({ debouncedSearch, genre, authorId }),
    [authorId, debouncedSearch, genre],
  );

  useEffect(() => {
    setSongs(initialSongs);
    setHasMore(initialHasMore);
    setPage(1);
    setSearch(initialSearch);
    setGenre(initialGenre);
    setAuthorId(initialAuthorId);
  }, [initialAuthorId, initialGenre, initialHasMore, initialSearch, initialSongs]);

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());

    if (debouncedSearch.trim()) {
      params.set("search", debouncedSearch.trim());
    } else {
      params.delete("search");
    }

    if (genre) {
      params.set("genre", genre);
    } else {
      params.delete("genre");
    }

    if (authorId) {
      params.set("authorId", authorId);
    } else {
      params.delete("authorId");
    }

    const nextQuery = params.toString();
    const currentQuery = searchParams.toString();

    if (nextQuery !== currentQuery) {
      router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname, {
        scroll: false,
      });
    }
  }, [authorId, debouncedSearch, genre, pathname, router, searchParams]);

  async function fetchSongs(nextPage: number, append: boolean) {
    setLoading(true);

    try {
      const params = new URLSearchParams({
        page: String(nextPage),
        limit: "12",
      });

      if (debouncedSearch) params.set("search", debouncedSearch);
      if (genre && genre !== "All") params.set("genre", genre);
      if (authorId) params.set("authorId", authorId);

      const response = await fetch(`/api/songs?${params.toString()}`);
      const payload = await response.json();
      const nextSongs = payload.data?.songs ?? [];

      setSongs((current) =>
        append
          ? [
              ...current,
              ...nextSongs.filter(
                (song: SerializedSong) => !current.some((item) => item.id === song.id),
              ),
            ]
          : nextSongs,
      );
      setHasMore(Boolean(payload.data?.hasMore));
      setPage(nextPage);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void fetchSongs(1, false);
  }, [queryKey]);

  useEffect(() => {
    if (!hasMore || loading || !loadMoreRef.current) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void fetchSongs(page + 1, true);
        }
      },
      { rootMargin: "200px" },
    );

    observer.observe(loadMoreRef.current);

    return () => observer.disconnect();
  }, [hasMore, loading, page, queryKey]);

  return (
    <div className="page-shell">
      <section className="surface p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="section-title">Library</h1>
            <p className="text-sm text-muted-foreground">
              Explore public uploads, build a queue, and save what fits your sets.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant={view === "grid" ? "default" : "outline"}
              size="icon"
              onClick={() => setView("grid")}
            >
              <Grid2x2 className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant={view === "list" ? "default" : "outline"}
              size="icon"
              onClick={() => setView("list")}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1.5fr_0.7fr_0.8fr]">
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search songs"
          />
          <select
            className="h-11 rounded-2xl border border-input bg-background/60 px-4 text-sm"
            value={genre}
            onChange={(event) => setGenre(event.target.value)}
          >
            {genreOptions.map((option) => (
              <option key={option} value={option === "All" ? "" : option}>
                {option}
              </option>
            ))}
          </select>
          <select
            className="h-11 rounded-2xl border border-input bg-background/60 px-4 text-sm"
            value={authorId}
            onChange={(event) => setAuthorId(event.target.value)}
          >
            <option value="">All authors</option>
            {authors.map((author) => (
              <option key={author.id} value={author.id}>
                {author.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      {view === "grid" ? (
        <SongGrid songs={songs} playlistOptions={playlists} />
      ) : (
        <SongTable songs={songs} />
      )}

      <div ref={loadMoreRef} className="flex min-h-12 items-center justify-center text-sm text-muted-foreground">
        {loading ? "Loading more songs..." : hasMore ? "Scroll for more" : "You’ve reached the end"}
      </div>
    </div>
  );
}

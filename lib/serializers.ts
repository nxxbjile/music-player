import type {
  SerializedAuthor,
  SerializedPlaylistSong,
  SerializedPlaylist,
  SerializedSong,
  SerializedUser,
} from "@/lib/types";

function toId(value: unknown) {
  if (!value) {
    return "";
  }

  if (typeof value === "string") {
    return value;
  }

  if (typeof value === "object" && value !== null) {
    if ("id" in value && typeof value.id === "string") {
      return value.id;
    }

    if ("_id" in value && value._id) {
      return String(value._id);
    }
  }

  return String(value);
}

function toDateString(value: unknown) {
  if (!value) {
    return undefined;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  return new Date(String(value)).toISOString();
}

export function serializeUser(
  user: Record<string, unknown> | null | undefined,
): SerializedUser | null {
  if (!user) {
    return null;
  }

  return {
    id: toId(user),
    clerkId: String(user.clerkId ?? ""),
    email: String(user.email ?? ""),
    displayName: String(user.displayName ?? ""),
    avatarUrl: user.avatarUrl ? String(user.avatarUrl) : null,
    createdAt: toDateString(user.createdAt),
    updatedAt: toDateString(user.updatedAt),
  } satisfies SerializedUser;
}

export function serializeAuthor(
  author: Record<string, unknown> | string | null | undefined,
): SerializedAuthor | null {
  if (!author) {
    return null;
  }

  if (typeof author === "string") {
    return {
      id: author,
      name: "",
      bio: null,
      avatarUrl: null,
      avatarPublicId: null,
      createdBy: null,
    } satisfies SerializedAuthor;
  }

  return {
    id: toId(author),
    name: String(author.name ?? ""),
    bio: author.bio ? String(author.bio) : null,
    avatarUrl: author.avatarUrl ? String(author.avatarUrl) : null,
    avatarPublicId: author.avatarPublicId ? String(author.avatarPublicId) : null,
    createdBy:
      typeof author.createdBy === "object" && author.createdBy
        ? serializeUser(author.createdBy as Record<string, unknown>)
        : author.createdBy
          ? String(author.createdBy)
          : null,
    createdAt: toDateString(author.createdAt),
    updatedAt: toDateString(author.updatedAt),
    songCount:
      typeof author.songCount === "number" ? author.songCount : undefined,
    songs: Array.isArray(author.songs)
      ? author.songs
          .map((song) => serializeSong(song as Record<string, unknown>))
          .filter((song): song is SerializedSong => Boolean(song))
      : undefined,
  } satisfies SerializedAuthor;
}

export function serializeSong(
  song: Record<string, unknown> | null | undefined,
): SerializedSong | null {
  if (!song) {
    return null;
  }

  const uploadedBy =
    typeof song.uploadedBy === "object" && song.uploadedBy
      ? serializeUser(song.uploadedBy as Record<string, unknown>) ??
        toId(song.uploadedBy)
      : String(song.uploadedBy ?? "");

  const author: SerializedAuthor | null =
    typeof song.author === "object" && song.author
      ? serializeAuthor(song.author as Record<string, unknown>)
      : song.author
        ? {
            id: String(song.author),
            name: "",
            bio: null,
            avatarUrl: null,
            avatarPublicId: null,
            createdBy: null,
          }
        : null;

  return {
    id: toId(song),
    title: String(song.title ?? ""),
    durationSeconds: Number(song.durationSeconds ?? 0),
    audioUrl: String(song.audioUrl ?? ""),
    audioPublicId: String(song.audioPublicId ?? ""),
    coverUrl: song.coverUrl ? String(song.coverUrl) : null,
    coverPublicId: song.coverPublicId ? String(song.coverPublicId) : null,
    lyrics: song.lyrics ? String(song.lyrics) : null,
    genre: song.genre ? String(song.genre) : null,
    releaseYear:
      song.releaseYear === null || song.releaseYear === undefined
        ? null
        : Number(song.releaseYear),
    playCount: Number(song.playCount ?? 0),
    author,
    uploadedBy: uploadedBy ?? "",
    isPublic: Boolean(song.isPublic),
    createdAt: toDateString(song.createdAt),
    updatedAt: toDateString(song.updatedAt),
  } satisfies SerializedSong;
}

export function serializePlaylist(
  playlist: Record<string, unknown> | null | undefined,
): SerializedPlaylist | null {
  if (!playlist) {
    return null;
  }

  const owner =
    typeof playlist.owner === "object" && playlist.owner
      ? serializeUser(playlist.owner as Record<string, unknown>) ??
        toId(playlist.owner)
      : String(playlist.owner ?? "");

  const songs: SerializedPlaylistSong[] = Array.isArray(playlist.songs)
    ? playlist.songs
        .map((item) => {
          if (!item || typeof item !== "object") {
            return null;
          }

          const song = serializeSong(
            (item as { song?: Record<string, unknown> }).song,
          );

          if (!song) {
            return null;
          }

          return {
            song,
            position: Number((item as { position?: number }).position ?? 0),
            addedAt: toDateString(
              (item as { addedAt?: Date | string }).addedAt,
            )!,
          } satisfies SerializedPlaylistSong;
        })
        .filter((item): item is SerializedPlaylistSong => Boolean(item))
    : [];

  return {
    id: toId(playlist),
    name: String(playlist.name ?? ""),
    description: playlist.description ? String(playlist.description) : null,
    coverUrl: playlist.coverUrl ? String(playlist.coverUrl) : null,
    coverPublicId: playlist.coverPublicId
      ? String(playlist.coverPublicId)
      : null,
    owner,
    isPublic: Boolean(playlist.isPublic),
    songs,
    createdAt: toDateString(playlist.createdAt),
    updatedAt: toDateString(playlist.updatedAt),
  } satisfies SerializedPlaylist;
}

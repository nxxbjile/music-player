export type ActionState<T> = {
  data: T | null;
  error: string | null;
};

export type SerializedUser = {
  id: string;
  clerkId: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type SerializedAuthor = {
  id: string;
  name: string;
  bio: string | null;
  avatarUrl: string | null;
  avatarPublicId: string | null;
  createdBy: string | SerializedUser | null;
  createdAt?: string;
  updatedAt?: string;
  songCount?: number;
  songs?: SerializedSong[];
};

export type SerializedSong = {
  id: string;
  title: string;
  durationSeconds: number;
  audioUrl: string;
  audioPublicId: string;
  coverUrl: string | null;
  coverPublicId: string | null;
  lyrics: string | null;
  genre: string | null;
  releaseYear: number | null;
  playCount: number;
  author: SerializedAuthor | null;
  uploadedBy: string | SerializedUser;
  isPublic: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type SerializedPlaylistSong = {
  song: SerializedSong;
  position: number;
  addedAt: string;
};

export type SerializedPlaylist = {
  id: string;
  name: string;
  description: string | null;
  coverUrl: string | null;
  coverPublicId: string | null;
  owner: string | SerializedUser;
  isPublic: boolean;
  songs: SerializedPlaylistSong[];
  createdAt?: string;
  updatedAt?: string;
};

export type PaginatedSongs = {
  songs: SerializedSong[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
};

export type DashboardStats = {
  totalSongs: number;
  totalPlays: number;
  totalPlaylists: number;
  mostPlayedSong: SerializedSong | null;
};

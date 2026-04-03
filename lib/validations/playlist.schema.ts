import { z } from "zod";

export const playlistIdSchema = z.string().min(1, "Playlist id is required.");

export const playlistSchema = z.object({
  name: z.string().min(1, "Playlist name is required.").max(120),
  description: z.string().max(1000).optional().nullable(),
  coverUrl: z.string().url().optional().nullable(),
  coverPublicId: z.string().optional().nullable(),
  isPublic: z.coerce.boolean().default(true),
});

export const playlistUpdateSchema = playlistSchema.partial();

export const playlistSongSchema = z.object({
  playlistId: z.string().min(1),
  songId: z.string().min(1),
  newPosition: z.coerce.number().int().min(0).optional(),
});

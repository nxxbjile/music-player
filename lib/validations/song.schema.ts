import { z } from "zod";

export const songIdSchema = z.string().min(1, "Song id is required.");

export const songMetadataSchema = z.object({
  title: z.string().min(1, "Title is required.").max(200),
  durationSeconds: z.coerce.number().min(0),
  audioUrl: z.string().url(),
  audioPublicId: z.string().min(1),
  coverUrl: z.string().url().optional().nullable(),
  coverPublicId: z.string().optional().nullable(),
  lyrics: z.string().optional().nullable(),
  genre: z.string().optional().nullable(),
  releaseYear: z.coerce.number().int().min(1900).max(2100).optional().nullable(),
  authorId: z.string().optional().nullable(),
  isPublic: z.coerce.boolean().default(true),
});

export const songUpdateSchema = songMetadataSchema.partial().extend({
  title: z.string().min(1).max(200).optional(),
});

export const publicSongsFilterSchema = z.object({
  genre: z.string().optional().nullable(),
  authorId: z.string().optional().nullable(),
  search: z.string().optional().nullable(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

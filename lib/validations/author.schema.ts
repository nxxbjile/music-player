import { z } from "zod";

export const authorIdSchema = z.string().min(1, "Author id is required.");

export const authorSchema = z.object({
  name: z.string().min(1, "Author name is required.").max(120),
  bio: z.string().max(1000).optional().nullable(),
  avatarUrl: z.string().url().optional().nullable(),
  avatarPublicId: z.string().optional().nullable(),
});

export const authorUpdateSchema = authorSchema.partial();

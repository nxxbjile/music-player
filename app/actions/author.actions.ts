"use server";

import { revalidatePath, revalidateTag } from "next/cache";

import { fileToBuffer, getCurrentDbUser, getErrorMessage, nullify } from "@/lib/action-utils";
import { deleteResource, uploadImage } from "@/lib/cloudinary";
import { connectDB } from "@/lib/db";
import { Author } from "@/lib/models/Author";
import { Song } from "@/lib/models/Song";
import { serializeAuthor, serializeSong } from "@/lib/serializers";
import type { ActionState, SerializedAuthor } from "@/lib/types";
import {
  authorIdSchema,
  authorSchema,
  authorUpdateSchema,
} from "@/lib/validations/author.schema";

function getAuthorString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : null;
}

function parseAuthorPayload(payload: FormData | Record<string, unknown>) {
  if (payload instanceof FormData) {
    return {
      name: getAuthorString(payload, "name") ?? "",
      bio: nullify(getAuthorString(payload, "bio")),
      avatarUrl: nullify(getAuthorString(payload, "avatarUrl")),
      avatarPublicId: nullify(getAuthorString(payload, "avatarPublicId")),
    };
  }

  return payload;
}

function parseAuthorUpdatePayload(payload: FormData | Record<string, unknown>) {
  if (!(payload instanceof FormData)) {
    return payload;
  }

  const parsed: Record<string, unknown> = {};

  if (payload.has("name")) parsed.name = getAuthorString(payload, "name") ?? "";
  if (payload.has("bio")) parsed.bio = nullify(getAuthorString(payload, "bio"));
  if (payload.has("avatarUrl")) {
    parsed.avatarUrl = nullify(getAuthorString(payload, "avatarUrl"));
  }
  if (payload.has("avatarPublicId")) {
    parsed.avatarPublicId = nullify(getAuthorString(payload, "avatarPublicId"));
  }

  return parsed;
}

function getAvatarFile(payload: FormData | Record<string, unknown>) {
  if (!(payload instanceof FormData)) {
    return null;
  }

  const file = payload.get("avatarFile");
  return file instanceof File && file.size > 0 ? file : null;
}

export async function createAuthor(
  payload: FormData | Record<string, unknown>,
): Promise<ActionState<SerializedAuthor>> {
  await connectDB();

  try {
    const dbUser = await getCurrentDbUser();

    if (!dbUser) {
      return { data: null, error: "Unauthorized." };
    }

    const parsed = authorSchema.safeParse(parseAuthorPayload(payload));

    if (!parsed.success) {
      return {
        data: null,
        error: parsed.error.issues[0]?.message ?? "Invalid author payload.",
      };
    }

    const avatarFile = getAvatarFile(payload);
    let avatarUrl = parsed.data.avatarUrl ?? null;
    let avatarPublicId = parsed.data.avatarPublicId ?? null;

    if (avatarFile) {
      const uploadedAvatar = await uploadImage(
        await fileToBuffer(avatarFile),
        "authors",
      );

      avatarUrl = uploadedAvatar.url;
      avatarPublicId = uploadedAvatar.publicId;
    }

    const author = await Author.create({
      name: parsed.data.name,
      bio: parsed.data.bio ?? null,
      avatarUrl,
      avatarPublicId,
      createdBy: dbUser._id,
    });

    revalidateTag("authors");
    revalidatePath("/authors");
    revalidatePath("/dashboard");

    return {
      data: serializeAuthor(author.toObject()),
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: getErrorMessage(error),
    };
  }
}

export async function updateAuthor(
  id: string,
  payload: FormData | Record<string, unknown>,
): Promise<ActionState<SerializedAuthor>> {
  await connectDB();

  try {
    const parsedId = authorIdSchema.safeParse(id);

    if (!parsedId.success) {
      return { data: null, error: "Invalid author id." };
    }

    const dbUser = await getCurrentDbUser();

    if (!dbUser) {
      return { data: null, error: "Unauthorized." };
    }

    const author = await Author.findById(parsedId.data);

    if (!author) {
      return { data: null, error: "Author not found." };
    }

    if (String(author.createdBy) !== String(dbUser._id)) {
      return { data: null, error: "You do not own this author." };
    }

    const basePayload = parseAuthorUpdatePayload(payload);
    const parsed = authorUpdateSchema.safeParse(basePayload);

    if (!parsed.success) {
      return {
        data: null,
        error: parsed.error.issues[0]?.message ?? "Invalid author update.",
      };
    }

    const avatarFile = getAvatarFile(payload);
    let avatarUrl = parsed.data.avatarUrl ?? author.avatarUrl ?? null;
    let avatarPublicId = parsed.data.avatarPublicId ?? author.avatarPublicId ?? null;

    if (avatarFile) {
      if (author.avatarPublicId) {
        await deleteResource(author.avatarPublicId, "image");
      }

      const uploadedAvatar = await uploadImage(
        await fileToBuffer(avatarFile),
        "authors",
      );

      avatarUrl = uploadedAvatar.url;
      avatarPublicId = uploadedAvatar.publicId;
    }

    const updateData: Record<string, unknown> = {
      avatarUrl,
      avatarPublicId,
    };

    if ("name" in basePayload) updateData.name = parsed.data.name;
    if ("bio" in basePayload) updateData.bio = parsed.data.bio ?? null;

    const updatedAuthor = (await Author.findByIdAndUpdate(
      parsedId.data,
      updateData,
      { new: true },
    ).lean()) as Record<string, unknown> | null;

    revalidateTag("authors");
    revalidatePath("/authors");
    revalidatePath(`/authors/${parsedId.data}`);
    revalidatePath("/dashboard");

    return {
      data: serializeAuthor(updatedAuthor),
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: getErrorMessage(error),
    };
  }
}

export async function deleteAuthor(
  id: string,
): Promise<ActionState<{ id: string; songCount: number }>> {
  await connectDB();

  try {
    const parsedId = authorIdSchema.safeParse(id);

    if (!parsedId.success) {
      return { data: null, error: "Invalid author id." };
    }

    const dbUser = await getCurrentDbUser();

    if (!dbUser) {
      return { data: null, error: "Unauthorized." };
    }

    const author = await Author.findById(parsedId.data);

    if (!author) {
      return { data: null, error: "Author not found." };
    }

    if (String(author.createdBy) !== String(dbUser._id)) {
      return { data: null, error: "You do not own this author." };
    }

    const songCount = await Song.countDocuments({ author: parsedId.data });

    if (songCount > 0) {
      return {
        data: null,
        error: `Cannot delete author. ${songCount} song(s) still reference this author.`,
      };
    }

    if (author.avatarPublicId) {
      await deleteResource(author.avatarPublicId, "image");
    }

    await Author.findByIdAndDelete(parsedId.data);

    revalidateTag("authors");
    revalidatePath("/authors");
    revalidatePath("/dashboard");

    return {
      data: { id: parsedId.data, songCount },
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: getErrorMessage(error),
    };
  }
}

export async function getAuthors(): Promise<ActionState<SerializedAuthor[]>> {
  await connectDB();

  try {
    const authors = (await Author.aggregate([
      { $sort: { name: 1 } },
      {
        $lookup: {
          from: "songs",
          localField: "_id",
          foreignField: "author",
          as: "songs",
        },
      },
      {
        $addFields: {
          songCount: { $size: "$songs" },
        },
      },
      {
        $project: {
          songs: 0,
        },
      },
    ])) as Record<string, unknown>[];

    return {
      data: authors.map((author) => serializeAuthor(author)!).filter(Boolean),
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: getErrorMessage(error),
    };
  }
}

export async function getAuthorById(
  id: string,
): Promise<ActionState<SerializedAuthor>> {
  await connectDB();

  try {
    const parsedId = authorIdSchema.safeParse(id);

    if (!parsedId.success) {
      return { data: null, error: "Invalid author id." };
    }

    const [author, songs] = await Promise.all([
      Author.findById(parsedId.data).populate("createdBy").lean(),
      Song.find({ author: parsedId.data })
        .sort({ createdAt: -1 })
        .populate("author")
        .populate("uploadedBy")
        .lean(),
    ]);

    if (!author) {
      return { data: null, error: "Author not found." };
    }

    return {
      data: {
        ...serializeAuthor(author as Record<string, unknown>)!,
        songs: (songs as Record<string, unknown>[])
          .map((song) => serializeSong(song)!)
          .filter(Boolean),
      },
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: getErrorMessage(error),
    };
  }
}

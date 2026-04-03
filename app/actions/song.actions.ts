"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { auth } from "@clerk/nextjs/server";
import { Types } from "mongoose";

import {
  fileToBuffer,
  getCurrentDbUser,
  getErrorMessage,
  nullify,
  parseBoolean,
} from "@/lib/action-utils";
import { deleteResource, uploadAudio, uploadImage } from "@/lib/cloudinary";
import { connectDB } from "@/lib/db";
import { PlayHistory } from "@/lib/models/PlayHistory";
import { Song } from "@/lib/models/Song";
import { serializeSong } from "@/lib/serializers";
import type { ActionState, PaginatedSongs, SerializedSong } from "@/lib/types";
import { escapeRegExp } from "@/lib/utils";
import {
  publicSongsFilterSchema,
  songIdSchema,
  songMetadataSchema,
  songUpdateSchema,
} from "@/lib/validations/song.schema";

function getString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : null;
}

function getOptionalFile(formData: FormData, key: string) {
  const value = formData.get(key);
  return value instanceof File && value.size > 0 ? value : null;
}

function parseSongFormData(formData: FormData) {
  return {
    title: getString(formData, "title") ?? "",
    durationSeconds: getString(formData, "durationSeconds") ?? 0,
    audioUrl: getString(formData, "audioUrl") ?? "",
    audioPublicId: getString(formData, "audioPublicId") ?? "",
    coverUrl: nullify(getString(formData, "coverUrl")),
    coverPublicId: nullify(getString(formData, "coverPublicId")),
    lyrics: nullify(getString(formData, "lyrics")),
    genre: nullify(getString(formData, "genre")),
    releaseYear: nullify(getString(formData, "releaseYear")),
    authorId: nullify(getString(formData, "authorId")),
    isPublic: parseBoolean(formData.get("isPublic"), true),
  };
}

function parseSongUpdateFormData(formData: FormData) {
  const payload: Record<string, unknown> = {};

  if (formData.has("title")) payload.title = getString(formData, "title") ?? "";
  if (formData.has("durationSeconds")) {
    payload.durationSeconds = getString(formData, "durationSeconds");
  }
  if (formData.has("audioUrl")) payload.audioUrl = getString(formData, "audioUrl") ?? "";
  if (formData.has("audioPublicId")) {
    payload.audioPublicId = getString(formData, "audioPublicId") ?? "";
  }
  if (formData.has("coverUrl")) payload.coverUrl = nullify(getString(formData, "coverUrl"));
  if (formData.has("coverPublicId")) {
    payload.coverPublicId = nullify(getString(formData, "coverPublicId"));
  }
  if (formData.has("lyrics")) payload.lyrics = nullify(getString(formData, "lyrics"));
  if (formData.has("genre")) payload.genre = nullify(getString(formData, "genre"));
  if (formData.has("releaseYear")) {
    payload.releaseYear = nullify(getString(formData, "releaseYear"));
  }
  if (formData.has("authorId")) payload.authorId = nullify(getString(formData, "authorId"));
  if (formData.has("isPublic")) {
    payload.isPublic = parseBoolean(formData.get("isPublic"), true);
  }

  return payload;
}

async function populateSongById(songId: string) {
  return (await Song.findById(songId)
    .populate("author")
    .populate("uploadedBy")
    .lean()) as Record<string, unknown> | null;
}

export async function uploadSong(
  formData: FormData,
): Promise<ActionState<SerializedSong>> {
  await connectDB();

  try {
    const dbUser = await getCurrentDbUser();

    if (!dbUser) {
      return { data: null, error: "Unauthorized." };
    }

    const audioFile = getOptionalFile(formData, "audioFile");
    const coverFile = getOptionalFile(formData, "coverFile");

    const parsed = songMetadataSchema.safeParse(parseSongFormData(formData));

    if (!parsed.success && !audioFile) {
      return {
        data: null,
        error: parsed.error.issues[0]?.message ?? "Invalid song payload.",
      };
    }

    let audioUpload = parsed.success
      ? {
          url: parsed.data.audioUrl,
          publicId: parsed.data.audioPublicId,
          duration: parsed.data.durationSeconds,
        }
      : null;

    if (audioFile) {
      const buffer = await fileToBuffer(audioFile);
      audioUpload = await uploadAudio(buffer, audioFile.name);
    }

    if (!audioUpload) {
      return {
        data: null,
        error: "Audio is required.",
      };
    }

    let coverUpload = parsed.success
      ? {
          url: parsed.data.coverUrl ?? null,
          publicId: parsed.data.coverPublicId ?? null,
        }
      : {
          url: null,
          publicId: null,
        };

    if (coverFile) {
      const buffer = await fileToBuffer(coverFile);
      coverUpload = await uploadImage(buffer, "covers");
    }

    const fallbackPayload = parseSongFormData(formData);
    const payload = parsed.success
      ? parsed.data
      : songMetadataSchema.parse({
          ...fallbackPayload,
          audioUrl: audioUpload.url,
          audioPublicId: audioUpload.publicId,
          durationSeconds: audioUpload.duration,
          coverUrl: coverUpload.url,
          coverPublicId: coverUpload.publicId,
        });

    const song = await Song.create({
      title: payload.title,
      durationSeconds: audioUpload.duration,
      audioUrl: audioUpload.url,
      audioPublicId: audioUpload.publicId,
      coverUrl: coverUpload.url,
      coverPublicId: coverUpload.publicId,
      lyrics: payload.lyrics ?? null,
      genre: payload.genre ?? null,
      releaseYear: payload.releaseYear ?? null,
      author: payload.authorId ? new Types.ObjectId(payload.authorId) : null,
      uploadedBy: dbUser._id,
      isPublic: payload.isPublic,
    });

    revalidateTag("songs");
    revalidatePath("/library");
    revalidatePath("/dashboard");

    return {
      data: serializeSong(await populateSongById(String(song._id))),
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: getErrorMessage(error),
    };
  }
}

export async function updateSong(
  id: string,
  payload: FormData | Record<string, unknown>,
): Promise<ActionState<SerializedSong>> {
  await connectDB();

  try {
    const parsedId = songIdSchema.safeParse(id);

    if (!parsedId.success) {
      return { data: null, error: "Invalid song id." };
    }

    const dbUser = await getCurrentDbUser();

    if (!dbUser) {
      return { data: null, error: "Unauthorized." };
    }

    const song = await Song.findById(parsedId.data);

    if (!song) {
      return { data: null, error: "Song not found." };
    }

    if (String(song.uploadedBy) !== String(dbUser._id)) {
      return { data: null, error: "You do not own this song." };
    }

    const isFormData = payload instanceof FormData;
    const basePayload = isFormData ? parseSongUpdateFormData(payload) : { ...payload };

    const parsed = songUpdateSchema.safeParse(basePayload);

    if (!parsed.success) {
      return {
        data: null,
        error: parsed.error.issues[0]?.message ?? "Invalid song update.",
      };
    }

    const coverFile = isFormData ? getOptionalFile(payload, "coverFile") : null;
    let coverUrl = parsed.data.coverUrl ?? song.coverUrl ?? null;
    let coverPublicId = parsed.data.coverPublicId ?? song.coverPublicId ?? null;

    if (coverFile) {
      if (song.coverPublicId) {
        await deleteResource(song.coverPublicId, "image");
      }

      const uploadedCover = await uploadImage(
        await fileToBuffer(coverFile),
        "covers",
      );

      coverUrl = uploadedCover.url;
      coverPublicId = uploadedCover.publicId;
    }

    const updateData: Record<string, unknown> = {
      coverUrl,
      coverPublicId,
    };

    if ("title" in basePayload) updateData.title = parsed.data.title;
    if ("durationSeconds" in basePayload) {
      updateData.durationSeconds = parsed.data.durationSeconds;
    }
    if ("audioUrl" in basePayload) updateData.audioUrl = parsed.data.audioUrl;
    if ("audioPublicId" in basePayload) {
      updateData.audioPublicId = parsed.data.audioPublicId;
    }
    if ("lyrics" in basePayload) updateData.lyrics = parsed.data.lyrics ?? null;
    if ("genre" in basePayload) updateData.genre = parsed.data.genre ?? null;
    if ("releaseYear" in basePayload) {
      updateData.releaseYear = parsed.data.releaseYear ?? null;
    }
    if ("authorId" in basePayload) {
      updateData.author = parsed.data.authorId
        ? new Types.ObjectId(parsed.data.authorId)
        : null;
    }
    if ("isPublic" in basePayload && typeof parsed.data.isPublic === "boolean") {
      updateData.isPublic = parsed.data.isPublic;
    }

    const updatedSong = (await Song.findByIdAndUpdate(
      parsedId.data,
      updateData,
      { new: true },
    )
      .populate("author")
      .populate("uploadedBy")
      .lean()) as Record<string, unknown> | null;

    revalidateTag("songs");
    revalidatePath("/library");
    revalidatePath("/dashboard");
    revalidatePath(`/songs/${parsedId.data}`);

    return {
      data: serializeSong(updatedSong),
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: getErrorMessage(error),
    };
  }
}

export async function deleteSong(id: string): Promise<ActionState<{ id: string }>> {
  await connectDB();

  try {
    const parsedId = songIdSchema.safeParse(id);

    if (!parsedId.success) {
      return { data: null, error: "Invalid song id." };
    }

    const dbUser = await getCurrentDbUser();

    if (!dbUser) {
      return { data: null, error: "Unauthorized." };
    }

    const song = await Song.findById(parsedId.data);

    if (!song) {
      return { data: null, error: "Song not found." };
    }

    if (String(song.uploadedBy) !== String(dbUser._id)) {
      return { data: null, error: "You do not own this song." };
    }

    await deleteResource(song.audioPublicId, "video");

    if (song.coverPublicId) {
      await deleteResource(song.coverPublicId, "image");
    }

    await Song.findByIdAndDelete(parsedId.data);

    revalidateTag("songs");
    revalidatePath("/library");
    revalidatePath("/dashboard");

    return {
      data: { id: parsedId.data },
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: getErrorMessage(error),
    };
  }
}

export async function getSongsByUser(): Promise<ActionState<SerializedSong[]>> {
  await connectDB();

  try {
    const dbUser = await getCurrentDbUser();

    if (!dbUser) {
      return { data: null, error: "Unauthorized." };
    }

    const songs = await Song.find({ uploadedBy: dbUser._id })
      .sort({ createdAt: -1 })
      .populate("author")
      .populate("uploadedBy")
      .lean();

    return {
      data: songs.map((song) => serializeSong(song)!).filter(Boolean),
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: getErrorMessage(error),
    };
  }
}

export async function getPublicSongs(
  filters: Partial<{
    genre: string | null;
    authorId: string | null;
    search: string | null;
    page: number;
    limit: number;
  }> = {},
): Promise<ActionState<PaginatedSongs>> {
  await connectDB();

  try {
    const parsed = publicSongsFilterSchema.safeParse(filters);

    if (!parsed.success) {
      return {
        data: null,
        error: parsed.error.issues[0]?.message ?? "Invalid filters.",
      };
    }

    const query: Record<string, unknown> = {
      isPublic: true,
    };

    if (parsed.data.genre) {
      query.genre = parsed.data.genre;
    }

    if (parsed.data.authorId) {
      query.author = new Types.ObjectId(parsed.data.authorId);
    }

    const trimmedSearch = parsed.data.search?.trim();

    if (trimmedSearch) {
      const safeSearch = escapeRegExp(trimmedSearch);
      query.$or = [
        { title: { $regex: safeSearch, $options: "i" } },
        { genre: { $regex: safeSearch, $options: "i" } },
      ];
    }

    const skip = (parsed.data.page - 1) * parsed.data.limit;

    const [songs, total] = await Promise.all([
      Song.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parsed.data.limit)
        .populate("author")
        .populate("uploadedBy")
        .lean(),
      Song.countDocuments(query),
    ]);

    return {
      data: {
        songs: songs.map((song) => serializeSong(song)!).filter(Boolean),
        total,
        page: parsed.data.page,
        limit: parsed.data.limit,
        hasMore: skip + songs.length < total,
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

export async function getSongById(
  id: string,
): Promise<ActionState<SerializedSong>> {
  await connectDB();

  try {
    const parsedId = songIdSchema.safeParse(id);

    if (!parsedId.success) {
      return { data: null, error: "Invalid song id." };
    }

    const { userId } = await auth();
    const song = (await Song.findById(parsedId.data)
      .populate("author")
      .populate("uploadedBy")
      .lean()) as any;

    if (!song) {
      return { data: null, error: "Song not found." };
    }

    if (
      !song.isPublic &&
      (!userId || String((song.uploadedBy as { clerkId?: string })?.clerkId) !== userId)
    ) {
      return { data: null, error: "Song is private." };
    }

    return {
      data: serializeSong(song),
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: getErrorMessage(error),
    };
  }
}

export async function incrementPlayCount(
  id: string,
): Promise<ActionState<{ id: string; playCount: number }>> {
  await connectDB();

  try {
    const parsedId = songIdSchema.safeParse(id);

    if (!parsedId.success) {
      return { data: null, error: "Invalid song id." };
    }

    const song = (await Song.findByIdAndUpdate(
      parsedId.data,
      { $inc: { playCount: 1 } },
      { new: true },
    ).lean()) as any;

    if (!song) {
      return { data: null, error: "Song not found." };
    }

    const dbUser = await getCurrentDbUser();

    if (dbUser) {
      await PlayHistory.create({
        user: dbUser._id,
        song: song._id,
      });
    }

    revalidateTag("songs");
    revalidatePath("/library");
    revalidatePath("/dashboard");

    return {
      data: {
        id: parsedId.data,
        playCount: song.playCount,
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

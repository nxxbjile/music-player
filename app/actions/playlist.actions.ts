"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { auth } from "@clerk/nextjs/server";
import { Types } from "mongoose";

import { fileToBuffer, getCurrentDbUser, getErrorMessage, nullify } from "@/lib/action-utils";
import { deleteResource, uploadImage } from "@/lib/cloudinary";
import { connectDB } from "@/lib/db";
import { Playlist } from "@/lib/models/Playlist";
import { Song } from "@/lib/models/Song";
import { serializePlaylist } from "@/lib/serializers";
import type { ActionState, SerializedPlaylist } from "@/lib/types";
import {
  playlistIdSchema,
  playlistSchema,
  playlistSongSchema,
  playlistUpdateSchema,
} from "@/lib/validations/playlist.schema";

function getPlaylistString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : null;
}

function parsePlaylistPayload(payload: FormData | Record<string, unknown>) {
  if (payload instanceof FormData) {
    return {
      name: getPlaylistString(payload, "name") ?? "",
      description: nullify(getPlaylistString(payload, "description")),
      coverUrl: nullify(getPlaylistString(payload, "coverUrl")),
      coverPublicId: nullify(getPlaylistString(payload, "coverPublicId")),
      isPublic:
        getPlaylistString(payload, "isPublic") === null
          ? true
          : getPlaylistString(payload, "isPublic") === "true",
    };
  }

  return payload;
}

function parsePlaylistUpdatePayload(payload: FormData | Record<string, unknown>) {
  if (!(payload instanceof FormData)) {
    return payload;
  }

  const parsed: Record<string, unknown> = {};

  if (payload.has("name")) parsed.name = getPlaylistString(payload, "name") ?? "";
  if (payload.has("description")) {
    parsed.description = nullify(getPlaylistString(payload, "description"));
  }
  if (payload.has("coverUrl")) {
    parsed.coverUrl = nullify(getPlaylistString(payload, "coverUrl"));
  }
  if (payload.has("coverPublicId")) {
    parsed.coverPublicId = nullify(getPlaylistString(payload, "coverPublicId"));
  }
  if (payload.has("isPublic")) {
    parsed.isPublic = getPlaylistString(payload, "isPublic") === "true";
  }

  return parsed;
}

function getPlaylistCoverFile(payload: FormData | Record<string, unknown>) {
  if (!(payload instanceof FormData)) {
    return null;
  }

  const file = payload.get("coverFile");
  return file instanceof File && file.size > 0 ? file : null;
}

async function getPopulatedPlaylist(playlistId: string) {
  return (await Playlist.findById(playlistId)
    .populate("owner")
    .populate({
      path: "songs.song",
      populate: [{ path: "author" }, { path: "uploadedBy" }],
    })
    .lean()) as Record<string, unknown> | null;
}

export async function createPlaylist(
  payload: FormData | Record<string, unknown>,
): Promise<ActionState<SerializedPlaylist>> {
  await connectDB();

  try {
    const dbUser = await getCurrentDbUser();

    if (!dbUser) {
      return { data: null, error: "Unauthorized." };
    }

    const parsed = playlistSchema.safeParse(parsePlaylistPayload(payload));

    if (!parsed.success) {
      return {
        data: null,
        error: parsed.error.issues[0]?.message ?? "Invalid playlist payload.",
      };
    }

    const coverFile = getPlaylistCoverFile(payload);
    let coverUrl = parsed.data.coverUrl ?? null;
    let coverPublicId = parsed.data.coverPublicId ?? null;

    if (coverFile) {
      const uploadedCover = await uploadImage(
        await fileToBuffer(coverFile),
        "playlists",
      );

      coverUrl = uploadedCover.url;
      coverPublicId = uploadedCover.publicId;
    }

    const playlist = await Playlist.create({
      name: parsed.data.name,
      description: parsed.data.description ?? null,
      coverUrl,
      coverPublicId,
      owner: dbUser._id,
      isPublic: parsed.data.isPublic,
      songs: [],
    });

    revalidateTag("playlists");
    revalidatePath("/playlists");
    revalidatePath("/dashboard");

    return {
      data: serializePlaylist(await getPopulatedPlaylist(String(playlist._id))),
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: getErrorMessage(error),
    };
  }
}

export async function updatePlaylist(
  id: string,
  payload: FormData | Record<string, unknown>,
): Promise<ActionState<SerializedPlaylist>> {
  await connectDB();

  try {
    const parsedId = playlistIdSchema.safeParse(id);

    if (!parsedId.success) {
      return { data: null, error: "Invalid playlist id." };
    }

    const dbUser = await getCurrentDbUser();

    if (!dbUser) {
      return { data: null, error: "Unauthorized." };
    }

    const playlist = await Playlist.findById(parsedId.data);

    if (!playlist) {
      return { data: null, error: "Playlist not found." };
    }

    if (String(playlist.owner) !== String(dbUser._id)) {
      return { data: null, error: "You do not own this playlist." };
    }

    const basePayload = parsePlaylistUpdatePayload(payload);
    const parsed = playlistUpdateSchema.safeParse(basePayload);

    if (!parsed.success) {
      return {
        data: null,
        error: parsed.error.issues[0]?.message ?? "Invalid playlist update.",
      };
    }

    const coverFile = getPlaylistCoverFile(payload);
    let coverUrl = parsed.data.coverUrl ?? playlist.coverUrl ?? null;
    let coverPublicId =
      parsed.data.coverPublicId ?? playlist.coverPublicId ?? null;

    if (coverFile) {
      if (playlist.coverPublicId) {
        await deleteResource(playlist.coverPublicId, "image");
      }

      const uploadedCover = await uploadImage(
        await fileToBuffer(coverFile),
        "playlists",
      );

      coverUrl = uploadedCover.url;
      coverPublicId = uploadedCover.publicId;
    }

    const updateData: Record<string, unknown> = {
      coverUrl,
      coverPublicId,
    };

    if ("name" in basePayload) updateData.name = parsed.data.name;
    if ("description" in basePayload) {
      updateData.description = parsed.data.description ?? null;
    }
    if ("isPublic" in basePayload && typeof parsed.data.isPublic === "boolean") {
      updateData.isPublic = parsed.data.isPublic;
    }

    await Playlist.findByIdAndUpdate(parsedId.data, updateData);

    revalidateTag("playlists");
    revalidatePath("/playlists");
    revalidatePath(`/playlists/${parsedId.data}`);
    revalidatePath("/dashboard");

    return {
      data: serializePlaylist(await getPopulatedPlaylist(parsedId.data)),
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: getErrorMessage(error),
    };
  }
}

export async function deletePlaylist(
  id: string,
): Promise<ActionState<{ id: string }>> {
  await connectDB();

  try {
    const parsedId = playlistIdSchema.safeParse(id);

    if (!parsedId.success) {
      return { data: null, error: "Invalid playlist id." };
    }

    const dbUser = await getCurrentDbUser();

    if (!dbUser) {
      return { data: null, error: "Unauthorized." };
    }

    const playlist = await Playlist.findById(parsedId.data);

    if (!playlist) {
      return { data: null, error: "Playlist not found." };
    }

    if (String(playlist.owner) !== String(dbUser._id)) {
      return { data: null, error: "You do not own this playlist." };
    }

    if (playlist.coverPublicId) {
      await deleteResource(playlist.coverPublicId, "image");
    }

    await Playlist.findByIdAndDelete(parsedId.data);

    revalidateTag("playlists");
    revalidatePath("/playlists");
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

export async function addSongToPlaylist(
  playlistId: string,
  songId: string,
): Promise<ActionState<SerializedPlaylist>> {
  await connectDB();

  try {
    const parsed = playlistSongSchema.safeParse({ playlistId, songId });

    if (!parsed.success) {
      return { data: null, error: "Invalid playlist or song id." };
    }

    const dbUser = await getCurrentDbUser();

    if (!dbUser) {
      return { data: null, error: "Unauthorized." };
    }

    const [playlist, song] = await Promise.all([
      Playlist.findById(parsed.data.playlistId),
      Song.findById(parsed.data.songId),
    ]);

    if (!playlist || !song) {
      return { data: null, error: "Playlist or song not found." };
    }

    if (String(playlist.owner) !== String(dbUser._id)) {
      return { data: null, error: "You do not own this playlist." };
    }

    const nextPosition = playlist.songs.length;
    playlist.songs.push({
      song: new Types.ObjectId(parsed.data.songId),
      position: nextPosition,
      addedAt: new Date(),
    });
    await playlist.save();

    revalidateTag("playlists");
    revalidatePath("/playlists");
    revalidatePath(`/playlists/${playlistId}`);

    return {
      data: serializePlaylist(await getPopulatedPlaylist(playlistId)),
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: getErrorMessage(error),
    };
  }
}

export async function removeSongFromPlaylist(
  playlistId: string,
  songId: string,
): Promise<ActionState<SerializedPlaylist>> {
  await connectDB();

  try {
    const parsed = playlistSongSchema.safeParse({ playlistId, songId });

    if (!parsed.success) {
      return { data: null, error: "Invalid playlist or song id." };
    }

    const dbUser = await getCurrentDbUser();

    if (!dbUser) {
      return { data: null, error: "Unauthorized." };
    }

    const playlist = await Playlist.findById(parsed.data.playlistId);

    if (!playlist) {
      return { data: null, error: "Playlist not found." };
    }

    if (String(playlist.owner) !== String(dbUser._id)) {
      return { data: null, error: "You do not own this playlist." };
    }

    const nextSongs = [...playlist.songs];
    const removeIndex = nextSongs.findIndex(
      (entry) => String(entry.song) === parsed.data.songId,
    );

    if (removeIndex === -1) {
      return { data: null, error: "Song is not in this playlist." };
    }

    nextSongs.splice(removeIndex, 1);
    playlist.songs = nextSongs.map((entry, index) => ({
      song: entry.song,
      position: index,
      addedAt: entry.addedAt,
    }));
    await playlist.save();

    revalidateTag("playlists");
    revalidatePath("/playlists");
    revalidatePath(`/playlists/${playlistId}`);

    return {
      data: serializePlaylist(await getPopulatedPlaylist(playlistId)),
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: getErrorMessage(error),
    };
  }
}

export async function reorderPlaylist(
  playlistId: string,
  songId: string,
  newPosition: number,
): Promise<ActionState<SerializedPlaylist>> {
  await connectDB();

  try {
    const parsed = playlistSongSchema.safeParse({ playlistId, songId, newPosition });

    if (!parsed.success || parsed.data.newPosition === undefined) {
      return { data: null, error: "Invalid reorder payload." };
    }

    const dbUser = await getCurrentDbUser();

    if (!dbUser) {
      return { data: null, error: "Unauthorized." };
    }

    const playlist = (await Playlist.findById(parsed.data.playlistId).lean()) as any;

    if (!playlist) {
      return { data: null, error: "Playlist not found." };
    }

    if (String(playlist.owner) !== String(dbUser._id)) {
      return { data: null, error: "You do not own this playlist." };
    }

    const orderedSongs = [...playlist.songs].sort((a, b) => a.position - b.position);
    const currentIndex = orderedSongs.findIndex(
      (entry) => String(entry.song) === parsed.data.songId,
    );

    if (currentIndex === -1) {
      return { data: null, error: "Song is not in this playlist." };
    }

    const boundedPosition = Math.max(
      0,
      Math.min(parsed.data.newPosition, orderedSongs.length - 1),
    );
    const [movedSong] = orderedSongs.splice(currentIndex, 1);
    orderedSongs.splice(boundedPosition, 0, movedSong);

    const operations = orderedSongs.map((entry, index) => ({
      updateOne: {
        filter: { _id: new Types.ObjectId(parsed.data.playlistId) },
        update: {
          $set: {
            "songs.$[songItem].position": index,
          },
        },
        arrayFilters: [{ "songItem.song": entry.song }],
      },
    }));

    await Playlist.bulkWrite(operations);

    revalidateTag("playlists");
    revalidatePath("/playlists");
    revalidatePath(`/playlists/${playlistId}`);

    return {
      data: serializePlaylist(await getPopulatedPlaylist(playlistId)),
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: getErrorMessage(error),
    };
  }
}

export async function getPlaylistsByUser(): Promise<
  ActionState<SerializedPlaylist[]>
> {
  await connectDB();

  try {
    const dbUser = await getCurrentDbUser();

    if (!dbUser) {
      return { data: null, error: "Unauthorized." };
    }

    const playlists = await Playlist.find({ owner: dbUser._id })
      .sort({ updatedAt: -1 })
      .populate("owner")
      .populate({
        path: "songs.song",
        select: "title coverUrl durationSeconds",
        populate: {
          path: "author",
          select: "name",
        },
      })
      .lean();

    return {
      data: playlists.map((playlist) => serializePlaylist(playlist)!).filter(Boolean),
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: getErrorMessage(error),
    };
  }
}

export async function getPublicPlaylists(): Promise<
  ActionState<SerializedPlaylist[]>
> {
  await connectDB();

  try {
    const playlists = await Playlist.find({ isPublic: true })
      .sort({ updatedAt: -1 })
      .populate("owner")
      .populate({
        path: "songs.song",
        select: "title coverUrl durationSeconds",
        populate: {
          path: "author",
          select: "name",
        },
      })
      .lean();

    return {
      data: playlists.map((playlist) => serializePlaylist(playlist)!).filter(Boolean),
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: getErrorMessage(error),
    };
  }
}

export async function getPlaylistById(
  id: string,
): Promise<ActionState<SerializedPlaylist>> {
  await connectDB();

  try {
    const parsedId = playlistIdSchema.safeParse(id);

    if (!parsedId.success) {
      return { data: null, error: "Invalid playlist id." };
    }

    const { userId } = await auth();
    const dbUser = userId ? await getCurrentDbUser() : null;
    const playlist = await getPopulatedPlaylist(parsedId.data);

    if (!playlist) {
      return { data: null, error: "Playlist not found." };
    }

    if (
      !playlist.isPublic &&
      (!dbUser ||
        String(
          typeof playlist.owner === "object" && playlist.owner
            ? (playlist.owner as { _id?: string })._id
            : playlist.owner,
        ) !== String(dbUser._id))
    ) {
      return { data: null, error: "Playlist is private." };
    }

    return {
      data: serializePlaylist(playlist),
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: getErrorMessage(error),
    };
  }
}

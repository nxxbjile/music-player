"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { auth } from "@clerk/nextjs/server";

import { connectDB } from "@/lib/db";
import { getCurrentClerkProfile, getCurrentDbUser, getErrorMessage } from "@/lib/action-utils";
import { User } from "@/lib/models/User";
import { Playlist } from "@/lib/models/Playlist";
import { Song } from "@/lib/models/Song";
import { serializeSong, serializeUser } from "@/lib/serializers";
import type { ActionState, DashboardStats, SerializedUser } from "@/lib/types";

export async function syncUser(): Promise<ActionState<SerializedUser>> {
  await connectDB();

  try {
    const { userId } = await auth();

    if (!userId) {
      return { data: null, error: null };
    }

    const profile = await getCurrentClerkProfile();

    if (!profile) {
      return { data: null, error: "Unable to load Clerk profile." };
    }

    const primaryEmail = profile.emailAddresses.find(
      (email) => email.id === profile.primaryEmailAddressId,
    )?.emailAddress;

    const user = (await User.findOneAndUpdate(
      { clerkId: userId },
      {
        clerkId: userId,
        email: primaryEmail ?? profile.emailAddresses[0]?.emailAddress ?? "",
        displayName:
          [profile.firstName, profile.lastName].filter(Boolean).join(" ") ||
          profile.username ||
          "Listener",
        avatarUrl: profile.imageUrl ?? null,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ).lean()) as Record<string, unknown> | null;

    revalidateTag("users");
    revalidatePath("/dashboard");

    return {
      data: serializeUser(user),
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: getErrorMessage(error),
    };
  }
}

export async function getDashboardStats(): Promise<ActionState<DashboardStats>> {
  await connectDB();

  try {
    const dbUser = await getCurrentDbUser();

    if (!dbUser) {
      return { data: null, error: "Unauthorized." };
    }

    const [songAgg, totalPlaylists, mostPlayedSong] = await Promise.all([
      Song.aggregate<{
        totalSongs: number;
        totalPlays: number;
      }>([
        { $match: { uploadedBy: dbUser._id } },
        {
          $group: {
            _id: null,
            totalSongs: { $sum: 1 },
            totalPlays: { $sum: "$playCount" },
          },
        },
      ]),
      Playlist.countDocuments({ owner: dbUser._id }),
      Song.findOne({ uploadedBy: dbUser._id })
        .sort({ playCount: -1, createdAt: -1 })
        .populate("author")
        .populate("uploadedBy")
        .lean(),
    ]);

    return {
      data: {
        totalSongs: songAgg[0]?.totalSongs ?? 0,
        totalPlays: songAgg[0]?.totalPlays ?? 0,
        totalPlaylists,
        mostPlayedSong: serializeSong(
          mostPlayedSong as Record<string, unknown> | null,
        ),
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

import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";

import { connectDB } from "@/lib/db";
import { PlayHistory } from "@/lib/models/PlayHistory";
import { Song } from "@/lib/models/Song";
import { User } from "@/lib/models/User";
import { serializeSong } from "@/lib/serializers";
import { songIdSchema } from "@/lib/validations/song.schema";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } },
) {
  await connectDB();

  try {
    const parsedId = songIdSchema.safeParse(params.id);

    if (!parsedId.success) {
      return NextResponse.json(
        {
          data: null,
          error: "Invalid song id.",
        },
        { status: 400 },
      );
    }

    const { userId } = await auth();
    const dbUser = userId
      ? ((await User.findOne({ clerkId: userId }).lean()) as any)
      : null;

    const song = (await Song.findById(parsedId.data)
      .populate("author")
      .populate("uploadedBy")
      .lean()) as any;

    if (!song) {
      return NextResponse.json(
        {
          data: null,
          error: "Song not found.",
        },
        { status: 404 },
      );
    }

    const ownerClerkId =
      typeof song.uploadedBy === "object" && song.uploadedBy
        ? String((song.uploadedBy as { clerkId?: string }).clerkId ?? "")
        : "";

    if (!song.isPublic && (!userId || ownerClerkId !== userId)) {
      return NextResponse.json(
        {
          data: null,
          error: "Song is private.",
        },
        { status: 403 },
      );
    }

    const updatedSong = (await Song.findByIdAndUpdate(
      parsedId.data,
      { $inc: { playCount: 1 } },
      { new: true },
    )
      .populate("author")
      .populate("uploadedBy")
      .lean()) as Record<string, unknown> | null;

    if (dbUser) {
      await PlayHistory.create({
        user: dbUser._id,
        song: parsedId.data,
      });
    }

    return NextResponse.json({
      data: serializeSong(updatedSong),
      error: null,
    });
  } catch (error) {
    return NextResponse.json(
      {
        data: null,
        error: error instanceof Error ? error.message : "Failed to fetch song.",
      },
      { status: 500 },
    );
  }
}

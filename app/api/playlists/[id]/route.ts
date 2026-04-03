import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";

import { connectDB } from "@/lib/db";
import { Playlist } from "@/lib/models/Playlist";
import { User } from "@/lib/models/User";
import { serializePlaylist } from "@/lib/serializers";
import { playlistIdSchema } from "@/lib/validations/playlist.schema";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } },
) {
  await connectDB();

  try {
    const parsedId = playlistIdSchema.safeParse(params.id);

    if (!parsedId.success) {
      return NextResponse.json(
        {
          data: null,
          error: "Invalid playlist id.",
        },
        { status: 400 },
      );
    }

    const { userId } = await auth();
    const dbUser = userId
      ? ((await User.findOne({ clerkId: userId }).lean()) as any)
      : null;

    const playlist = (await Playlist.findById(parsedId.data)
      .populate("owner")
      .populate({
        path: "songs.song",
        populate: [{ path: "author" }, { path: "uploadedBy" }],
      })
      .lean()) as any;

    if (!playlist) {
      return NextResponse.json(
        {
          data: null,
          error: "Playlist not found.",
        },
        { status: 404 },
      );
    }

    if (
      !playlist.isPublic &&
      (!dbUser || String(playlist.owner?._id ?? playlist.owner) !== String(dbUser._id))
    ) {
      return NextResponse.json(
        {
          data: null,
          error: "Playlist is private.",
        },
        { status: 403 },
      );
    }

    return NextResponse.json({
      data: serializePlaylist(playlist),
      error: null,
    });
  } catch (error) {
    return NextResponse.json(
      {
        data: null,
        error:
          error instanceof Error ? error.message : "Failed to fetch playlist.",
      },
      { status: 500 },
    );
  }
}

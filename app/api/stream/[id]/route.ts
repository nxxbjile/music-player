import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";

import { connectDB } from "@/lib/db";
import { getSignedResourceUrl } from "@/lib/cloudinary";
import { Song } from "@/lib/models/Song";
import { User } from "@/lib/models/User";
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

    const song = (await Song.findById(parsedId.data).lean()) as any;

    if (!song) {
      return NextResponse.json(
        {
          data: null,
          error: "Song not found.",
        },
        { status: 404 },
      );
    }

    if (
      !song.isPublic &&
      (!dbUser || String(song.uploadedBy) !== String(dbUser._id))
    ) {
      return NextResponse.json(
        {
          data: null,
          error: "Song is private.",
        },
        { status: 403 },
      );
    }

    const signedUrl = getSignedResourceUrl(song.audioPublicId, "video");

    return NextResponse.redirect(signedUrl);
  } catch (error) {
    return NextResponse.json(
      {
        data: null,
        error:
          error instanceof Error ? error.message : "Failed to stream song.",
      },
      { status: 500 },
    );
  }
}

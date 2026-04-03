import { NextResponse } from "next/server";
import { Types } from "mongoose";

import { connectDB } from "@/lib/db";
import { Song } from "@/lib/models/Song";
import { serializeSong } from "@/lib/serializers";
import { escapeRegExp } from "@/lib/utils";
import { publicSongsFilterSchema } from "@/lib/validations/song.schema";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  await connectDB();

  try {
    const { searchParams } = new URL(request.url);
    const parsed = publicSongsFilterSchema.safeParse({
      search: searchParams.get("search"),
      genre: searchParams.get("genre"),
      authorId: searchParams.get("authorId"),
      page: searchParams.get("page") ?? 1,
      limit: searchParams.get("limit") ?? 12,
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          data: null,
          error: parsed.error.issues[0]?.message ?? "Invalid query parameters.",
        },
        { status: 400 },
      );
    }

    const query: Record<string, unknown> = { isPublic: true };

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

    return NextResponse.json({
      data: {
        songs: songs.map((song) => serializeSong(song)!).filter(Boolean),
        total,
        page: parsed.data.page,
        limit: parsed.data.limit,
        hasMore: skip + songs.length < total,
      },
      error: null,
    });
  } catch (error) {
    return NextResponse.json(
      {
        data: null,
        error: error instanceof Error ? error.message : "Failed to fetch songs.",
      },
      { status: 500 },
    );
  }
}

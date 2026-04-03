import { NextResponse } from "next/server";

import { connectDB } from "@/lib/db";
import { Author } from "@/lib/models/Author";
import { serializeAuthor } from "@/lib/serializers";

export const dynamic = "force-dynamic";

export async function GET() {
  await connectDB();

  try {
    const authors = await Author.aggregate([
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
    ]);

    return NextResponse.json({
      data: authors.map((author) => serializeAuthor(author)!).filter(Boolean),
      error: null,
    });
  } catch (error) {
    return NextResponse.json(
      {
        data: null,
        error: error instanceof Error ? error.message : "Failed to fetch authors.",
      },
      { status: 500 },
    );
  }
}

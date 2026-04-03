import { NextResponse } from "next/server";

import { fileToBuffer } from "@/lib/action-utils";
import { uploadAudio } from "@/lib/cloudinary";
import { connectDB } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  await connectDB();

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        {
          data: null,
          error: "Audio file is required.",
        },
        { status: 400 },
      );
    }

    const uploadedAudio = await uploadAudio(await fileToBuffer(file), file.name);

    return NextResponse.json({
      data: uploadedAudio,
      error: null,
    });
  } catch (error) {
    return NextResponse.json(
      {
        data: null,
        error:
          error instanceof Error ? error.message : "Audio upload failed.",
      },
      { status: 500 },
    );
  }
}

import { NextResponse } from "next/server";

import { fileToBuffer } from "@/lib/action-utils";
import { uploadImage } from "@/lib/cloudinary";
import { connectDB } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  await connectDB();

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folder = formData.get("folder");

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        {
          data: null,
          error: "Image file is required.",
        },
        { status: 400 },
      );
    }

    const uploadedImage = await uploadImage(
      await fileToBuffer(file),
      typeof folder === "string" && folder ? folder : "covers",
    );

    return NextResponse.json({
      data: uploadedImage,
      error: null,
    });
  } catch (error) {
    return NextResponse.json(
      {
        data: null,
        error:
          error instanceof Error ? error.message : "Image upload failed.",
      },
      { status: 500 },
    );
  }
}

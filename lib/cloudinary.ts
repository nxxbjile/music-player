import {
  v2 as cloudinary,
  type UploadApiOptions,
  type UploadApiResponse,
} from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

function uploadBuffer(
  buffer: Buffer,
  options: UploadApiOptions,
) {
  return new Promise<UploadApiResponse>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error || !result) {
        reject(error ?? new Error("Cloudinary upload failed."));
        return;
      }

      resolve(result);
    });

    stream.end(buffer);
  });
}

export async function uploadAudio(buffer: Buffer, filename: string) {
  const result = await uploadBuffer(buffer, {
    resource_type: "video",
    folder: "music-player/audio",
    public_id: filename.replace(/\.[^/.]+$/, ""),
    use_filename: true,
    unique_filename: true,
    overwrite: false,
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    duration: Math.round(result.duration ?? 0),
  };
}

export async function uploadImage(buffer: Buffer, folder: string) {
  const result = await uploadBuffer(buffer, {
    resource_type: "image",
    folder: `music-player/${folder}`,
    use_filename: true,
    unique_filename: true,
    overwrite: false,
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
  };
}

export async function deleteResource(
  publicId: string,
  resourceType: "image" | "video",
) {
  return cloudinary.uploader.destroy(publicId, {
    resource_type: resourceType,
  });
}

export function getSignedResourceUrl(
  publicId: string,
  resourceType: "image" | "video",
) {
  return cloudinary.url(publicId, {
    resource_type: resourceType,
    type: "upload",
    sign_url: true,
    secure: true,
  });
}

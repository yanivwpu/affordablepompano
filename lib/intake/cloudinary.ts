import { v2 as cloudinary } from "cloudinary";

export const UPLOAD_LIMITS = {
  logoMaxBytes: 2 * 1024 * 1024,
  coverMaxBytes: 5 * 1024 * 1024,
  ownerMaxBytes: 5 * 1024 * 1024,
  galleryMaxBytes: 5 * 1024 * 1024,
  promoMaxBytes: 5 * 1024 * 1024,
  galleryMaxCount: 12,
  allowedMime: ["image/jpeg", "image/png", "image/webp"] as const,
};

export type UploadKind =
  | "logo"
  | "cover"
  | "owner"
  | "gallery"
  | "promo";

function configureCloudinary() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary environment variables are not configured");
  }
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
  return cloudinary;
}

export function maxBytesForKind(kind: UploadKind): number {
  switch (kind) {
    case "logo":
      return UPLOAD_LIMITS.logoMaxBytes;
    case "cover":
      return UPLOAD_LIMITS.coverMaxBytes;
    case "owner":
      return UPLOAD_LIMITS.ownerMaxBytes;
    case "gallery":
      return UPLOAD_LIMITS.galleryMaxBytes;
    case "promo":
      return UPLOAD_LIMITS.promoMaxBytes;
  }
}

export function isAllowedMime(mime: string): boolean {
  return (UPLOAD_LIMITS.allowedMime as readonly string[]).includes(mime);
}

export async function uploadImageBuffer(options: {
  buffer: Buffer;
  mime: string;
  kind: UploadKind;
  folderSuffix?: string;
}): Promise<{
  url: string;
  publicId: string;
  bytes: number;
  format?: string;
  width?: number;
  height?: number;
}> {
  if (!isAllowedMime(options.mime)) {
    throw new Error("Unsupported file type");
  }
  if (options.buffer.byteLength > maxBytesForKind(options.kind)) {
    throw new Error("File too large");
  }

  const client = configureCloudinary();
  const folder =
    process.env.CLOUDINARY_UPLOAD_FOLDER?.trim() ||
    "affordablepompano/business-intake";

  type UploadResult = {
    secure_url: string;
    public_id: string;
    bytes: number;
    format?: string;
    width?: number;
    height?: number;
  };

  const result = await new Promise<UploadResult>((resolve, reject) => {
    const stream = client.uploader.upload_stream(
      {
        folder: `${folder}/${options.kind}${options.folderSuffix ? `/${options.folderSuffix}` : ""}`,
        resource_type: "image",
        overwrite: false,
        unique_filename: true,
        use_filename: false,
      },
      (error, uploadResult) => {
        if (error || !uploadResult?.secure_url || !uploadResult.public_id) {
          reject(error ?? new Error("Cloudinary upload failed"));
          return;
        }
        resolve({
          secure_url: uploadResult.secure_url,
          public_id: uploadResult.public_id,
          bytes: uploadResult.bytes ?? options.buffer.byteLength,
          format: uploadResult.format,
          width: uploadResult.width,
          height: uploadResult.height,
        });
      },
    );
    stream.end(options.buffer);
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    bytes: result.bytes,
    format: result.format,
    width: result.width,
    height: result.height,
  };
}

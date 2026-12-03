import "server-only";

import sharp from "sharp";

import {
  MEDIA_CONFIG,
} from "@/data/media-config";

export async function optimizeImage(file: File) {
  if (file.size === 0) {
    throw new Error("Filen är tom.");
  }

  if (file.size > MEDIA_CONFIG.maxFileSize) {
    throw new Error("Bilden får vara högst 4 MiB.");
  }

  if (
    !MEDIA_CONFIG.allowedMimeTypes.includes(
      file.type
    )
  ) {
    throw new Error(
      "Endast JPEG, PNG och WebP tillåts."
    );
  }

  const buffer = Buffer.from(
    await file.arrayBuffer()
  );

  const image = sharp(buffer, {
    limitInputPixels: MEDIA_CONFIG.maxInputPixels,
    failOn: "warning",
  });

  const metadata = await image.metadata();

  if (
    !metadata.format ||
    !MEDIA_CONFIG.allowedFormats.includes(
      metadata.format
    )
  ) {
    throw new Error("Ogiltigt bildformat.");
  }

  if ((metadata.pages ?? 1) > 1) {
    throw new Error(
      "Animerade bilder stöds inte."
    );
  }

  if (!metadata.width || !metadata.height) {
    throw new Error("Ogiltiga bilddimensioner.");
  }

  if (
    metadata.width * metadata.height >
    MEDIA_CONFIG.maxInputPixels
  ) {
    throw new Error(
      "Bildens upplösning är för stor."
    );
  }

  const result = await image
    .rotate()
    .resize({
      width: MEDIA_CONFIG.maxWidth,
      height: MEDIA_CONFIG.maxHeight,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({
      quality: MEDIA_CONFIG.quality,
    })
    .toBuffer({
      resolveWithObject: true,
    });

  return {
    buffer: result.data,

    width: result.info.width,
    height: result.info.height,

    size: result.info.size,

    mimeType: "image/webp",
  };
}
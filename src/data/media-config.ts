export const MEDIA_CONFIG = {
  maxFileSize: 4 * 1024 * 1024,

  maxInputPixels: 40_000_000,

  maxWidth: 2400,
  maxHeight: 2400,

  quality: 85,

  allowedMimeTypes: [
    "image/jpeg",
    "image/png",
    "image/webp",
  ],

  allowedFormats: [
    "jpeg",
    "png",
    "webp",
  ],
};

export function formatFileSize(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(
    bytes /
    (1024 * 1024)
  ).toFixed(1)} MB`;
}
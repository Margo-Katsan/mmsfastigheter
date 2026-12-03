export type AdminMediaAsset = {
  id: string;
  filename: string;
  url: string;
  storageKey: string;
  mimeType: string;

  size: number;

  width: number | null;
  height: number | null;

  alt: string | null;

  createdAt: Date;
};

export type MediaActionState = {
  success?: boolean;
  error?: string;
  message?: string;
};
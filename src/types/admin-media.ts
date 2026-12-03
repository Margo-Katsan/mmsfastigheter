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

  deletionPending: boolean;

  createdAt: Date;
};

export type MediaActionState = {
  success?: boolean;
  error?: string;
  message?: string;
};

export type MediaOption = {
  id: string;
  filename: string;
  url: string;
  alt: string | null;
  width: number | null;
  height: number | null;
};

export type LegacyImageOption = {
  value: string;
  label: string;
};
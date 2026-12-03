export type SiteSettingsData = {
  companyName: string;

  description: string;
  development: string;

  established: number;
  region: string;
  propertyArea: number;

  updatedAt: Date;
};

export type SiteSettingsFormValues = {
  description: string;
  development: string;

  established: string;
  region: string;
  propertyArea: string;
};

export type SiteSettingsActionState = {
  success?: boolean;
  error?: string;
  message?: string;

  errors?: Partial<
    Record<
      keyof SiteSettingsFormValues,
      string[]
    >
  >;
};
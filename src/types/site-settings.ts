export type SiteSettingsData = {
  companyName: string;

  description: string;
  development: string;

  established: number;
  region: string;
  propertyArea: number;

  projectContactId: string | null;

  updatedAt: Date;
};

export type SiteSettingsFormValues = {
  description: string;
  development: string;

  established: string;
  region: string;
  propertyArea: string;

  projectContactId: string;
};

export type ProjectContactOption = {
  id: string;
  name: string;
  role: string;

  phone: string | null;
  phoneHref: string | null;
  email: string | null;

  imageUrl: string | null;

  isActive: boolean;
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
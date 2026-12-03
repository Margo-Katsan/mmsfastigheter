export type ContactSettings = {
  companyName: string;

  organisationNumber: string | null;
  address: string | null;
  postalCode: string | null;
  city: string | null;

  phone: string | null;
  email: string | null;

  maintenanceEmail: string;
  emergencyPhone: string | null;

  facebookUrl: string | null;
  instagramUrl: string | null;
  linkedinUrl: string | null;

  updatedAt: Date;
};

export type ContactSettingsFormValues = {
  companyName: string;

  organisationNumber: string;
  address: string;
  postalCode: string;
  city: string;

  phone: string;
  email: string;

  maintenanceEmail: string;
  emergencyPhone: string;

  facebookUrl: string;
  instagramUrl: string;
  linkedinUrl: string;
};

export type ContactSettingsActionState = {
  success?: boolean;
  error?: string;
  errors?: Record<string, string[] | undefined>;
};
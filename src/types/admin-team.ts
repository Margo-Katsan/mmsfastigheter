export type AdminTeamMember = {
  id: string;
  slug: string;

  name: string;
  role: string;
  description: string | null;

  phone: string | null;
  phoneHref: string | null;
  email: string | null;

  imageUrl: string | null;

  sortOrder: number;
  isActive: boolean;

  createdAt: Date;
  updatedAt: Date;
};

export type AdminTeamFilters = {
  search: string;
  status: string;
};

export type TeamFormValues = {
  name: string;
  role: string;
  description: string;
  phone: string;
  email: string;
  imageUrl: string;
  sortOrder: string;
  isActive: boolean;
};

export type TeamActionState = {
  error?: string;
  errors?: Record<string, string[] | undefined>;
};
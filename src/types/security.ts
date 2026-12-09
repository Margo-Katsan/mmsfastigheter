export type SecurityData = {
  user: {
    id: string;
    name: string | null;
    email: string;
    role: "ADMIN" | "EDITOR";
    twoFactorEnabled: boolean;
  };

  recoveryCodes: {
    total: number;
    unused: number;
    used: number;
  };
};

export type RecoveryCodesActionState = {
  success?: boolean;
  error?: string;
  message?: string;
  codes?: string[];

  errors?: {
    password?: string[];
    code?: string[];
  };
};

export type ChangePasswordActionState = {
  success?: boolean;
  error?: string;
  message?: string;

  errors?: {
    currentPassword?: string[];
    newPassword?: string[];
    confirmPassword?: string[];
    code?: string[];
  };
};
export interface AuthResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export interface ApiMessageResponse {
  message: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  created_at: string;
  updated_at: string;
  role: string;
  is_super_admin: boolean;
  permissions: string[];
}

export interface UpdateProfileRequest {
  password: string;
  password_confirmation: string;
}

export interface ProfileUpdateResponse {
  success: boolean;
  message: string;
  data: {
    user: {
      id: number;
      name: string;
      email: string;
      role: string | null;
      created_at: string;
      updated_at: string;
    };
    access_token: string;
    token_type: string;
    expires_in: number;
  };
}

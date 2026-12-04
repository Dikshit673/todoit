export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatar: string;
  createdAt: string;
}

export interface StoredUser extends AuthUser {
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface SignupInput {
  name: string;
  email: string;
  password: string;
}

export interface UpdateProfileInput {
  name: string;
  email: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export interface ResetPasswordInput {
  email: string;
  newPassword: string;
}

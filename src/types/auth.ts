export type UserRole =
  | "owner"
  | "designer"
  | "dev"
  | "editor"
  | "social"
  | "copy"
  | "suporte"
  | "financeiro"
  | "cliente";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string | null;
  phone?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: Omit<User, "passwordHash">;
  token: string;
}

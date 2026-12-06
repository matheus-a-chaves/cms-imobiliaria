export interface User {
  id?: number;
  username: string;
  email: string;
  nome: string;
  role: UserRole;
}

export enum UserRole {
  ADMIN = 'ADMIN',
  CORRETOR = 'CORRETOR',
  USUARIO = 'USUARIO'
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  type: string;
  user: User;
}

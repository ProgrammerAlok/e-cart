import { Address } from './address.model';

export type UserRole = 'CUSTOMER' | 'ADMIN';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  address?: Address;
}

export interface AuthRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  country: string;
  state: string;
  city: string;
  address1: string;
  address2: string;
  zipCode: string;
  phoneNumber: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface CustomerProfile {
  id: string;
  name: string;
  country: string;
  state: string;
  city: string;
  address1: string;
  address2: string;
  zipCode: string;
  phoneNumber: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

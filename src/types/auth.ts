import type { Id } from "./common";
import type { User } from "./user";

export interface LoginFormData {
  email: string;
  password: string;
  otp?: string;
}

export interface SignUpFormData {
  email: string;
  password: string;
  firstname: string;
  lastname: string;
  day: string;
  month: string;
  year: string;
  gender: "Male" | "Female" | string;
  otp?: string;
}

export interface SignUpPayload {
  email: string;
  password: string;
  day: string;
  month: string;
  year: string;
  fullName: string;
  gender: string;
}

export interface LoginResponseData {
  accessToken?: string;
  user?: User;
  requires2FA?: boolean;
  active?: boolean;
}

export interface DeviceInfo {
  idUser?: Id;
  visitorId?: string;
  [key: string]: unknown;
}

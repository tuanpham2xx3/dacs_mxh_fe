export interface ApiResponse<T> {
  success?: boolean;
  status?: number | string;
  message?: string;
  data: T;
}

export interface ApiErrorResponse {
  message?: string;
  error?: string;
  status?: number;
}

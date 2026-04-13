import axios from 'axios';

export const apiClient = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

// Unwrap the ApiResponse envelope so callers get `data` directly
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ?? error.message ?? 'An unexpected error occurred';
    return Promise.reject(new Error(message));
  },
);

// Typed helper for paginated responses
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PagedResult<T> {
  success: boolean;
  data: T[];
  pagination: PaginationMeta;
}

export interface SingleResult<T> {
  success: boolean;
  data: T;
}

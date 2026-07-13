import axios, { AxiosError } from 'axios';

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || '',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
apiClient.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export async function apiCall<T>(
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  url: string,
  data?: any
): Promise<T> {
  try {
    const response = await apiClient({
      method,
      url,
      data,
    });

    if (response.data.success) {
      return response.data.data;
    } else {
      throw new Error(response.data.error || 'API request failed');
    }
  } catch (error) {
    const axiosError = error as AxiosError<ApiResponse<T>>;
    throw new Error(axiosError.response?.data?.error || 'Network error');
  }
}

export default apiClient;

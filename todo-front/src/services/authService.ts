import api from './api';
import type { AuthResponse } from '../types';

export const authService = {
  login: async (data: any) => {
    const response = await api.post<AuthResponse>('/auth/login', data);
    return response.data;
  },
  register: async (data: any) => {
    const response = await api.post<AuthResponse>('/auth/register', data);
    return response.data;
  },
};

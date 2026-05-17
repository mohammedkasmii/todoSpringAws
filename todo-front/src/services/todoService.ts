import api from './api';
import type { PaginatedResponse, Todo, TodoRequest } from '../types';

export const todoService = {
  getAll: async (params?: { completed?: boolean; page?: number; size?: number; sortBy?: string; direction?: string }) => {
    const response = await api.get<PaginatedResponse<Todo>>('/todos', { params });
    return response.data;
  },
  getById: async (id: number) => {
    const response = await api.get<Todo>(`/todos/${id}`);
    return response.data;
  },
  create: async (data: TodoRequest) => {
    const response = await api.post<Todo>('/todos', data);
    return response.data;
  },
  update: async (id: number, data: TodoRequest) => {
    const response = await api.put<Todo>(`/todos/${id}`, data);
    return response.data;
  },
  delete: async (id: number) => {
    await api.delete(`/todos/${id}`);
  },
  markCompleted: async (id: number, completed: boolean) => {
    const response = await api.patch<Todo>(`/todos/${id}/completed`, null, {
      params: { completed },
    });
    return response.data;
  },
};

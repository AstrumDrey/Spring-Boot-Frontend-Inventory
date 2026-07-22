import apiClient from './client';
import type { CategoryResponse, CategoryRequest } from '../types/category';

export const getCategories = async (): Promise<CategoryResponse[]> => {
  const res = await apiClient.get('/categories');
  return res.data;
};

export const getCategory = async (id: number): Promise<CategoryResponse> => {
  const res = await apiClient.get(`/categories/${id}`);
  return res.data;
};

export const createCategory = async (data: CategoryRequest): Promise<CategoryResponse> => {
  const res = await apiClient.post('/categories', data);
  return res.data;
};

export const updateCategory = async (id: number, data: CategoryRequest): Promise<CategoryResponse> => {
  const res = await apiClient.put(`/categories/${id}`, data);
  return res.data;
};

export const deleteCategory = async (id: number): Promise<void> => {
  await apiClient.delete(`/categories/${id}`);
};

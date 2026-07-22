import apiClient from './client';
import type { ProductResponse, ProductRequest, PageResponse } from '../types/product';

export interface ProductFilters {
  name?: string;
  categoryId?: number;
  minPrice?: number;
  maxPrice?: number;
  minStock?: number;
  maxStock?: number;
  sort?: string;
  page?: number;
  size?: number;
}

export const getProducts = async (filters: ProductFilters): Promise<PageResponse<ProductResponse>> => {
  const params: Record<string, string | number> = {};
  if (filters.name) params.name = filters.name;
  if (filters.categoryId) params.categoryId = filters.categoryId;
  if (filters.minPrice !== undefined) params.minPrice = filters.minPrice;
  if (filters.maxPrice !== undefined) params.maxPrice = filters.maxPrice;
  if (filters.minStock !== undefined) params.minStock = filters.minStock;
  if (filters.maxStock !== undefined) params.maxStock = filters.maxStock;
  if (filters.sort) params.sort = filters.sort;
  if (filters.page !== undefined) params.page = filters.page;
  if (filters.size !== undefined) params.size = filters.size;

  const res = await apiClient.get('/products', { params });
  return res.data;
};

export const getProduct = async (id: number): Promise<ProductResponse> => {
  const res = await apiClient.get(`/products/${id}`);
  return res.data;
};

export const createProduct = async (data: ProductRequest): Promise<ProductResponse> => {
  const res = await apiClient.post('/products', data);
  return res.data;
};

export const updateProduct = async (id: number, data: ProductRequest): Promise<ProductResponse> => {
  const res = await apiClient.put(`/products/${id}`, data);
  return res.data;
};

export const deleteProduct = async (id: number): Promise<void> => {
  await apiClient.delete(`/products/${id}`);
};

export const getLowStockProducts = async (page?: number, size?: number): Promise<PageResponse<ProductResponse>> => {
  const res = await apiClient.get('/products/low-stock', { params: { page, size } });
  return res.data;
};

export const getLowStockCount = async (): Promise<number> => {
  const res = await apiClient.get('/products/low-stock/count');
  return res.data.count;
};

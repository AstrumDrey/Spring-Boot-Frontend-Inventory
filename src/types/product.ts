import type { CategoryResponse } from './category';

export interface ProductResponse {
  id: number;
  name: string;
  description: string;
  stock: number;
  stockMin: number;
  price: number;
  createdAt: string;
  categories: CategoryResponse[];
}

export interface ProductRequest {
  name: string;
  description: string;
  stock: number;
  stockMin: number;
  price: number;
  categoryIds: number[];
}

export interface PageResponse<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

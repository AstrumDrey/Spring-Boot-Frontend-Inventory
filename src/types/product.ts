export interface CategoryResponse {
  id: number;
  name: string;
  productCount: number;
}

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

export interface CategoryRequest {
  name: string;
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

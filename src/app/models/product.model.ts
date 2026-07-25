export type ProductStatus = 'ACTIVE' | 'INACTIVE';

export interface Product {
  productId: string;
  productName: string;
  description: string;
  price: number;
  quantityAvailable: number;
  categoryId: string;
  categoryName: string;
  imageUrl: string;
  productStatus: ProductStatus;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductRequest {
  productName: string;
  price: number;
  description: string;
  quantityAvailable: number;
  categoryId: string;
  imageUrl: string;
  productStatus: ProductStatus;
}

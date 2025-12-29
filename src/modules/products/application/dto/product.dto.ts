import type { Product } from "../../domain/product.aggregate.ts";

export interface ProductDTO {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  createdAt: string;
  updatedAt: string;
}

export function toProductDTO(product: Product): ProductDTO {
  return {
    id: product.id.value,
    name: product.name.value,
    description: product.description.value,
    price: product.price.value,
    stock: product.stock.value,
    category: product.category.value,
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  };
}

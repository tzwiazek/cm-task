import type { Product } from "./product.aggregate.ts";
import type { ProductId } from "./value-objects/product-id.vo.ts";

export interface IProductRepository {
  findById(id: ProductId): Promise<Product | null>;
  findAll(): Promise<Product[]>;
  findByIds(ids: ProductId[]): Promise<Product[]>;
  save(product: Product): Promise<void>;
  saveAll(products: Product[]): Promise<void>;
  exists(id: ProductId): Promise<boolean>;
}

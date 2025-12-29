import type { Low } from "lowdb";
import type { DatabaseSchema } from "#infrastructure/persistence/database.ts";
import type { Product } from "../domain/product.aggregate.ts";
import type { IProductRepository } from "../domain/product.repository.ts";
import type { ProductId } from "../domain/value-objects/product-id.vo.ts";
import { ProductMapper } from "./product.mapper.ts";

export class ProductRepository implements IProductRepository {
  constructor(private readonly db: Low<DatabaseSchema>) {}

  async findById(id: ProductId): Promise<Product | null> {
    await this.db.read();
    const schema = this.db.data.products.find((product) => product.id === id.value);

    if (!schema) {
      return null;
    }

    return ProductMapper.toDomain(schema);
  }

  async findAll(): Promise<Product[]> {
    await this.db.read();
    return this.db.data.products.map((schema) => ProductMapper.toDomain(schema));
  }

  async findByIds(ids: ProductId[]): Promise<Product[]> {
    await this.db.read();
    const idSet = new Set(ids.map((id) => id.value));

    return this.db.data.products
      .filter((product) => idSet.has(product.id))
      .map((schema) => ProductMapper.toDomain(schema));
  }

  async save(product: Product): Promise<void> {
    await this.db.read();

    const schema = ProductMapper.toSchema(product);
    const index = this.db.data.products.findIndex((product) => product.id === schema.id);

    if (index === -1) {
      this.db.data.products.push(schema);
    } else {
      this.db.data.products[index] = schema;
    }

    await this.db.write();
  }

  async saveAll(products: Product[]): Promise<void> {
    await this.db.read();

    const indexMap = new Map(this.db.data.products.map((product, idx) => [product.id, idx]));

    for (const product of products) {
      const schema = ProductMapper.toSchema(product);
      const existingIndex = indexMap.get(schema.id);

      if (existingIndex === undefined) {
        this.db.data.products.push(schema);
        indexMap.set(schema.id, this.db.data.products.length - 1);
      } else {
        this.db.data.products[existingIndex] = schema;
      }
    }

    await this.db.write();
  }

  async exists(id: ProductId): Promise<boolean> {
    await this.db.read();
    return this.db.data.products.some((product) => product.id === id.value);
  }
}

import { unwrapOrThrow } from "#shared/domain/result.ts";
import { Product } from "../domain/product.aggregate.ts";
import { Category } from "../domain/value-objects/category.vo.ts";
import { Description } from "../domain/value-objects/description.vo.ts";
import { Price } from "../domain/value-objects/price.vo.ts";
import { ProductId } from "../domain/value-objects/product-id.vo.ts";
import { ProductName } from "../domain/value-objects/product-name.vo.ts";
import { Stock } from "../domain/value-objects/stock.vo.ts";

export interface ProductSchema {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  createdAt: string;
  updatedAt: string;
}

export class ProductMapper {
  static toDomain(schema: ProductSchema): Product {
    const id = unwrapOrThrow(ProductId.create(schema.id), "product id", schema.id);
    const name = unwrapOrThrow(ProductName.create(schema.name), "product name", schema.name);
    const description = unwrapOrThrow(
      Description.create(schema.description),
      "description",
      schema.description,
    );
    const price = unwrapOrThrow(Price.create(schema.price), "price", schema.price);
    const stock = unwrapOrThrow(Stock.create(schema.stock), "stock", schema.stock);
    const category = unwrapOrThrow(Category.create(schema.category), "category", schema.category);

    return Product.reconstitute({
      id,
      name,
      description,
      price,
      stock,
      category,
      createdAt: new Date(schema.createdAt),
      updatedAt: new Date(schema.updatedAt),
    });
  }

  static toSchema(product: Product): ProductSchema {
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
}

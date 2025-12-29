import type { ValidationError } from "#shared/domain/domain-error.ts";
import { err, ok, type Result } from "#shared/domain/result.ts";
import { InsufficientStockError } from "./errors.ts";
import type { Category } from "./value-objects/category.vo.ts";
import type { Description } from "./value-objects/description.vo.ts";
import type { Price } from "./value-objects/price.vo.ts";
import { ProductId } from "./value-objects/product-id.vo.ts";
import type { ProductName } from "./value-objects/product-name.vo.ts";
import type { Stock } from "./value-objects/stock.vo.ts";

interface ProductProps {
  id: ProductId;
  name: ProductName;
  description: Description;
  price: Price;
  stock: Stock;
  category: Category;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProductInput {
  name: ProductName;
  description: Description;
  price: Price;
  stock: Stock;
  category: Category;
  now: Date;
}

export class Product {
  private constructor(private readonly props: ProductProps) {}

  static create(input: CreateProductInput): Product {
    return new Product({
      id: ProductId.generate(),
      name: input.name,
      description: input.description,
      price: input.price,
      stock: input.stock,
      category: input.category,
      createdAt: input.now,
      updatedAt: input.now,
    });
  }

  static reconstitute(props: ProductProps): Product {
    return new Product({
      ...props,
      createdAt: new Date(props.createdAt.getTime()),
      updatedAt: new Date(props.updatedAt.getTime()),
    });
  }

  get id(): ProductId {
    return this.props.id;
  }

  get name(): ProductName {
    return this.props.name;
  }

  get description(): Description {
    return this.props.description;
  }

  get price(): Price {
    return this.props.price;
  }

  get stock(): Stock {
    return this.props.stock;
  }

  get category(): Category {
    return this.props.category;
  }

  get createdAt(): Date {
    return new Date(this.props.createdAt.getTime());
  }

  get updatedAt(): Date {
    return new Date(this.props.updatedAt.getTime());
  }

  restock(amount: number, now: Date): Result<Product, ValidationError> {
    const newStockResult = this.props.stock.increase(amount);

    if (newStockResult.isErr()) {
      return err(newStockResult.error);
    }

    return ok(
      new Product({
        ...this.props,
        stock: newStockResult.value,
        updatedAt: now,
      }),
    );
  }

  sell(amount: number, now: Date): Result<Product, ValidationError | InsufficientStockError> {
    const newStockResult = this.props.stock.decrease(amount);

    if (newStockResult.isErr()) {
      return err(new InsufficientStockError(this.props.id.value, this.props.stock.value, amount));
    }

    return ok(
      new Product({
        ...this.props,
        stock: newStockResult.value,
        updatedAt: now,
      }),
    );
  }

  hasEnoughStock(amount: number): boolean {
    return this.props.stock.hasEnough(amount);
  }

  equals(other: Product): boolean {
    return this.props.id.equals(other.props.id);
  }
}

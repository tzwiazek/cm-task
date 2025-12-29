import type { Category } from "../../../domain/value-objects/category.vo.ts";
import type { Description } from "../../../domain/value-objects/description.vo.ts";
import type { Price } from "../../../domain/value-objects/price.vo.ts";
import type { ProductName } from "../../../domain/value-objects/product-name.vo.ts";
import type { Stock } from "../../../domain/value-objects/stock.vo.ts";

export class CreateProductCommand {
  constructor(
    readonly name: ProductName,
    readonly description: Description,
    readonly price: Price,
    readonly stock: Stock,
    readonly category: Category,
  ) {}
}

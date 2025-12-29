import { type NextFunction, type Request, type Response, Router } from "express";
import { z } from "zod";
import { UUID_REGEX } from "#shared/domain/base-id.vo.ts";
import { Quantity } from "#shared/domain/quantity.vo.ts";
import { CreateProductCommand } from "../application/commands/create-product/create-product.command.ts";
import type { CreateProductHandler } from "../application/commands/create-product/create-product.handler.ts";
import { RestockCommand } from "../application/commands/restock/restock.command.ts";
import type { RestockHandler } from "../application/commands/restock/restock.handler.ts";
import { SellCommand } from "../application/commands/sell/sell.command.ts";
import type { SellHandler } from "../application/commands/sell/sell.handler.ts";
import type { GetAllProductsHandler } from "../application/queries/get-all-products/get-all-products.handler.ts";
import { GetAllProductsQuery } from "../application/queries/get-all-products/get-all-products.query.ts";
import { Category, ProductCategoryType } from "../domain/value-objects/category.vo.ts";
import { Description } from "../domain/value-objects/description.vo.ts";
import { Price } from "../domain/value-objects/price.vo.ts";
import { ProductId } from "../domain/value-objects/product-id.vo.ts";
import { ProductName } from "../domain/value-objects/product-name.vo.ts";
import { Stock } from "../domain/value-objects/stock.vo.ts";

const createProductSchema = z.object({
  name: z.string().min(1).max(50),
  description: z.string().min(1).max(50),
  price: z.number().positive(),
  stock: z.number().int().min(0),
  category: z.enum(ProductCategoryType),
});

const restockSchema = z.object({
  amount: z.number().int().positive(),
});

const sellSchema = z.object({
  amount: z.number().int().positive(),
});

const idParamSchema = z.object({
  id: z.string().regex(UUID_REGEX, "Invalid UUID format"),
});

type CreateProductInput = z.infer<typeof createProductSchema>;
type RestockInput = z.infer<typeof restockSchema>;
type SellInput = z.infer<typeof sellSchema>;

export class ProductController {
  readonly router: Router;

  constructor(
    private readonly createProductHandler: CreateProductHandler,
    private readonly restockHandler: RestockHandler,
    private readonly sellHandler: SellHandler,
    private readonly getAllProductsHandler: GetAllProductsHandler,
  ) {
    this.router = Router();
    this.setupRoutes();
  }

  private setupRoutes(): void {
    this.router.get("/", this.getAllProducts.bind(this));
    this.router.post("/", this.createProduct.bind(this));
    this.router.post("/:id/restock", this.restock.bind(this));
    this.router.post("/:id/sell", this.sell.bind(this));
  }

  private async getAllProducts(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = new GetAllProductsQuery();
      const products = await this.getAllProductsHandler.execute(query);
      res.json(products);
    } catch (error) {
      next(error);
    }
  }

  private async createProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parseResult = createProductSchema.safeParse(req.body);
      if (!parseResult.success) {
        res.status(400).json({ error: parseResult.error.issues[0].message });
        return;
      }

      const input: CreateProductInput = parseResult.data;

      const nameResult = ProductName.create(input.name);
      if (nameResult.isErr()) {
        res.status(400).json({ error: nameResult.error.message });
        return;
      }

      const descriptionResult = Description.create(input.description);
      if (descriptionResult.isErr()) {
        res.status(400).json({ error: descriptionResult.error.message });
        return;
      }

      const priceResult = Price.create(input.price);
      if (priceResult.isErr()) {
        res.status(400).json({ error: priceResult.error.message });
        return;
      }

      const stockResult = Stock.create(input.stock);
      if (stockResult.isErr()) {
        res.status(400).json({ error: stockResult.error.message });
        return;
      }

      const categoryResult = Category.create(input.category);
      if (categoryResult.isErr()) {
        res.status(400).json({ error: categoryResult.error.message });
        return;
      }

      const command = new CreateProductCommand(
        nameResult.value,
        descriptionResult.value,
        priceResult.value,
        stockResult.value,
        categoryResult.value,
      );

      const product = await this.createProductHandler.execute(command);
      res.status(201).json(product);
    } catch (error) {
      next(error);
    }
  }

  private async restock(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const paramResult = idParamSchema.safeParse(req.params);
      if (!paramResult.success) {
        res.status(400).json({ error: paramResult.error.issues[0].message });
        return;
      }

      const bodyResult = restockSchema.safeParse(req.body);
      if (!bodyResult.success) {
        res.status(400).json({ error: bodyResult.error.issues[0].message });
        return;
      }

      const input: RestockInput = bodyResult.data;

      const productIdResult = ProductId.create(paramResult.data.id);
      if (productIdResult.isErr()) {
        res.status(400).json({ error: productIdResult.error.message });
        return;
      }

      const quantityResult = Quantity.create(input.amount);
      if (quantityResult.isErr()) {
        res.status(400).json({ error: quantityResult.error.message });
        return;
      }

      const command = new RestockCommand(productIdResult.value, quantityResult.value);
      const result = await this.restockHandler.execute(command);

      if (result.isErr()) {
        throw result.error;
      }

      res.json(result.value);
    } catch (error) {
      next(error);
    }
  }

  private async sell(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const paramResult = idParamSchema.safeParse(req.params);
      if (!paramResult.success) {
        res.status(400).json({ error: paramResult.error.issues[0].message });
        return;
      }

      const bodyResult = sellSchema.safeParse(req.body);
      if (!bodyResult.success) {
        res.status(400).json({ error: bodyResult.error.issues[0].message });
        return;
      }

      const input: SellInput = bodyResult.data;

      const productIdResult = ProductId.create(paramResult.data.id);
      if (productIdResult.isErr()) {
        res.status(400).json({ error: productIdResult.error.message });
        return;
      }

      const quantityResult = Quantity.create(input.amount);
      if (quantityResult.isErr()) {
        res.status(400).json({ error: quantityResult.error.message });
        return;
      }

      const command = new SellCommand(productIdResult.value, quantityResult.value);
      const result = await this.sellHandler.execute(command);

      if (result.isErr()) {
        throw result.error;
      }

      res.json(result.value);
    } catch (error) {
      next(error);
    }
  }
}

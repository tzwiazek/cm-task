import { type NextFunction, type Request, type Response, Router } from "express";
import { z } from "zod";
import { UUID_REGEX } from "#shared/domain/base-id.vo.ts";
import { Quantity } from "#shared/domain/quantity.vo.ts";
import { CustomerId } from "../../customers/domain/value-objects/customer-id.vo.ts";
import { ProductId } from "../../products/domain/value-objects/product-id.vo.ts";
import {
  CreateOrderCommand,
  type OrderProductItem,
} from "../application/commands/create-order/create-order.command.ts";
import type { CreateOrderHandler } from "../application/commands/create-order/create-order.handler.ts";

const createOrderSchema = z.object({
  customerId: z.string().regex(UUID_REGEX, "Invalid UUID format"),
  products: z
    .array(
      z.object({
        productId: z.string().regex(UUID_REGEX, "Invalid UUID format"),
        quantity: z.number().int().positive(),
      }),
    )
    .min(1),
});

type CreateOrderInput = z.infer<typeof createOrderSchema>;

export class OrderController {
  readonly router: Router;

  constructor(private readonly createOrderHandler: CreateOrderHandler) {
    this.router = Router();
    this.setupRoutes();
  }

  private setupRoutes(): void {
    this.router.post("/", this.createOrder.bind(this));
  }

  private async createOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parseResult = createOrderSchema.safeParse(req.body);
      if (!parseResult.success) {
        res.status(400).json({ error: parseResult.error.issues[0].message });
        return;
      }

      const input: CreateOrderInput = parseResult.data;

      const customerIdResult = CustomerId.create(input.customerId);
      if (customerIdResult.isErr()) {
        res.status(400).json({ error: customerIdResult.error.message });
        return;
      }

      const products: OrderProductItem[] = [];

      for (const item of input.products) {
        const productIdResult = ProductId.create(item.productId);
        if (productIdResult.isErr()) {
          res.status(400).json({ error: productIdResult.error.message });
          return;
        }

        const quantityResult = Quantity.create(item.quantity);
        if (quantityResult.isErr()) {
          res.status(400).json({ error: quantityResult.error.message });
          return;
        }

        products.push({
          productId: productIdResult.value,
          quantity: quantityResult.value,
        });
      }

      const command = new CreateOrderCommand(customerIdResult.value, products);

      const result = await this.createOrderHandler.execute(command);

      if (result.isErr()) {
        throw result.error;
      }

      res.status(201).json(result.value);
    } catch (error) {
      next(error);
    }
  }
}

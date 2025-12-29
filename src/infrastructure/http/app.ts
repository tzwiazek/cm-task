import express, { type Express } from "express";
import type { Low } from "lowdb";
import { CustomerRepository } from "../../modules/customers/infrastructure/customer.repository.ts";
import { CreateOrderHandler } from "../../modules/orders/application/commands/create-order/create-order.handler.ts";
import { DiscountCalculator } from "../../modules/orders/domain/discount/discount-calculator.ts";
import { OrderController } from "../../modules/orders/infrastructure/order.controller.ts";
import { OrderRepository } from "../../modules/orders/infrastructure/order.repository.ts";
import { CreateProductHandler } from "../../modules/products/application/commands/create-product/create-product.handler.ts";
import { RestockHandler } from "../../modules/products/application/commands/restock/restock.handler.ts";
import { SellHandler } from "../../modules/products/application/commands/sell/sell.handler.ts";
import { GetAllProductsHandler } from "../../modules/products/application/queries/get-all-products/get-all-products.handler.ts";
import { ProductController } from "../../modules/products/infrastructure/product.controller.ts";
import { ProductRepository } from "../../modules/products/infrastructure/product.repository.ts";
import type { DatabaseSchema } from "../persistence/database.ts";
import { errorHandler } from "./error-handler.ts";

export function createApp(db: Low<DatabaseSchema>): Express {
  const app = express();

  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  const productRepository = new ProductRepository(db);
  const customerRepository = new CustomerRepository(db);
  const orderRepository = new OrderRepository(db);

  const createProductHandler = new CreateProductHandler(productRepository);
  const restockHandler = new RestockHandler(productRepository);
  const sellHandler = new SellHandler(productRepository);
  const getAllProductsHandler = new GetAllProductsHandler(productRepository);

  const discountCalculator = new DiscountCalculator();
  const createOrderHandler = new CreateOrderHandler(
    orderRepository,
    productRepository,
    customerRepository,
    discountCalculator,
  );

  const productController = new ProductController(
    createProductHandler,
    restockHandler,
    sellHandler,
    getAllProductsHandler,
  );

  const orderController = new OrderController(createOrderHandler);

  app.use("/products", productController.router);
  app.use("/orders", orderController.router);

  app.use(errorHandler);

  return app;
}

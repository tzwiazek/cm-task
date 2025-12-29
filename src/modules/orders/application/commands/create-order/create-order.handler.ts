import type { DomainError } from "#shared/domain/domain-error.ts";
import { err, ok, type Result } from "#shared/domain/result.ts";
import type { ICustomerRepository } from "../../../../customers/domain/customer.repository.ts";
import type { IProductRepository } from "../../../../products/domain/product.repository.ts";
import type { DiscountCalculator } from "../../../domain/discount/discount-calculator.ts";
import {
  CustomerNotFoundError,
  EmptyOrderError,
  InsufficientStockForOrderError,
  ProductNotFoundForOrderError,
} from "../../../domain/errors.ts";
import { Order } from "../../../domain/order.aggregate.ts";
import type { IOrderRepository } from "../../../domain/order.repository.ts";
import { OrderLine } from "../../../domain/order-line.entity.ts";
import type { OrderDTO } from "../../dto/order.dto.ts";
import type { CreateOrderCommand } from "./create-order.command.ts";

export class CreateOrderHandler {
  constructor(
    private readonly orderRepository: IOrderRepository,
    private readonly productRepository: IProductRepository,
    private readonly customerRepository: ICustomerRepository,
    private readonly discountCalculator: DiscountCalculator,
  ) {}

  async execute(command: CreateOrderCommand): Promise<Result<OrderDTO, DomainError>> {
    if (command.products.length === 0) {
      return err(new EmptyOrderError());
    }

    const productIds = command.products.map((item) => item.productId);

    const [customer, products] = await Promise.all([
      this.customerRepository.findById(command.customerId),
      this.productRepository.findByIds(productIds),
    ]);

    if (!customer) {
      return err(new CustomerNotFoundError(command.customerId.value));
    }

    const productMap = new Map(products.map((product) => [product.id.value, product]));

    const now = new Date();
    const orderLines: OrderLine[] = [];
    const updatedProducts: typeof products = [];

    for (const orderProduct of command.products) {
      const product = productMap.get(orderProduct.productId.value);

      if (!product) {
        return err(new ProductNotFoundForOrderError(orderProduct.productId.value));
      }

      if (!product.hasEnoughStock(orderProduct.quantity.value)) {
        return err(
          new InsufficientStockForOrderError(
            orderProduct.productId.value,
            product.stock.value,
            orderProduct.quantity.value,
          ),
        );
      }

      const orderLineResult = OrderLine.create(
        product.id,
        product.name.value,
        product.category,
        product.price.value,
        orderProduct.quantity.value,
      );

      if (orderLineResult.isErr()) {
        return err(orderLineResult.error);
      }

      orderLines.push(orderLineResult.value);

      const sellResult = product.sell(orderProduct.quantity.value, now);
      if (sellResult.isOk()) {
        updatedProducts.push(sellResult.value);
      }
    }

    const discountResult = this.discountCalculator.calculate(orderLines, customer.location, now);

    const order = Order.create(
      command.customerId,
      orderLines,
      discountResult.subtotal,
      discountResult.total,
      discountResult.appliedDiscount,
      now,
    );

    await this.orderRepository.save(order);

    if (updatedProducts.length > 0) {
      await this.productRepository.saveAll(updatedProducts);
    }

    return ok({
      id: order.id.value,
      customerId: order.customerId.value,
      lines: order.lines.map((line) => ({
        productId: line.productId.value,
        productName: line.productName,
        category: line.category.value,
        unitPrice: line.unitPrice.amount,
        quantity: line.quantity,
        lineTotal: line.lineTotal.amount,
      })),
      subtotal: order.subtotal.amount,
      total: order.total.amount,
      appliedDiscount: order.appliedDiscount,
      totalQuantity: order.totalQuantity,
      createdAt: order.createdAt.toISOString(),
    });
  }
}

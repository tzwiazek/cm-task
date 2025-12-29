import type { DomainError } from "#shared/domain/domain-error.ts";
import { err, ok, type Result } from "#shared/domain/result.ts";
import { ProductNotFoundError } from "../../../domain/errors.ts";
import type { IProductRepository } from "../../../domain/product.repository.ts";
import { type ProductDTO, toProductDTO } from "../../dto/product.dto.ts";
import type { SellCommand } from "./sell.command.ts";

export class SellHandler {
  constructor(private readonly productRepository: IProductRepository) {}

  async execute(command: SellCommand): Promise<Result<ProductDTO, DomainError>> {
    const product = await this.productRepository.findById(command.productId);

    if (!product) {
      return err(new ProductNotFoundError(command.productId.value));
    }

    const sellResult = product.sell(command.amount.value, new Date());

    if (sellResult.isErr()) {
      return err(sellResult.error);
    }

    const updatedProduct = sellResult.value;
    await this.productRepository.save(updatedProduct);

    return ok(toProductDTO(updatedProduct));
  }
}

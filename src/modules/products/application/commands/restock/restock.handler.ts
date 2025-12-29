import type { DomainError } from "#shared/domain/domain-error.ts";
import { err, ok, type Result } from "#shared/domain/result.ts";
import { ProductNotFoundError } from "../../../domain/errors.ts";
import type { IProductRepository } from "../../../domain/product.repository.ts";
import { type ProductDTO, toProductDTO } from "../../dto/product.dto.ts";
import type { RestockCommand } from "./restock.command.ts";

export class RestockHandler {
  constructor(private readonly productRepository: IProductRepository) {}

  async execute(command: RestockCommand): Promise<Result<ProductDTO, DomainError>> {
    const product = await this.productRepository.findById(command.productId);

    if (!product) {
      return err(new ProductNotFoundError(command.productId.value));
    }

    const restockResult = product.restock(command.amount.value, new Date());

    if (restockResult.isErr()) {
      return err(restockResult.error);
    }

    const updatedProduct = restockResult.value;
    await this.productRepository.save(updatedProduct);

    return ok(toProductDTO(updatedProduct));
  }
}

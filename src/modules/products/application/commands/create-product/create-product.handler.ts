import { Product } from "../../../domain/product.aggregate.ts";
import type { IProductRepository } from "../../../domain/product.repository.ts";
import { type ProductDTO, toProductDTO } from "../../dto/product.dto.ts";
import type { CreateProductCommand } from "./create-product.command.ts";

export class CreateProductHandler {
  constructor(private readonly productRepository: IProductRepository) {}

  async execute(command: CreateProductCommand): Promise<ProductDTO> {
    const product = Product.create({
      name: command.name,
      description: command.description,
      price: command.price,
      stock: command.stock,
      category: command.category,
      now: new Date(),
    });

    await this.productRepository.save(product);

    return toProductDTO(product);
  }
}

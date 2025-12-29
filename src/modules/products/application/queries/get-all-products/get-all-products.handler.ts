import type { IProductRepository } from "../../../domain/product.repository.ts";
import { type ProductDTO, toProductDTO } from "../../dto/product.dto.ts";
import type { GetAllProductsQuery } from "./get-all-products.query.ts";

export class GetAllProductsHandler {
  constructor(private readonly productRepository: IProductRepository) {}

  async execute(_query: GetAllProductsQuery): Promise<ProductDTO[]> {
    const products = await this.productRepository.findAll();
    return products.map(toProductDTO);
  }
}

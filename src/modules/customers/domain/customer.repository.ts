import type { Customer } from "./customer.entity.ts";
import type { CustomerId } from "./value-objects/customer-id.vo.ts";

export interface ICustomerRepository {
  findById(id: CustomerId): Promise<Customer | null>;
  save(customer: Customer): Promise<void>;
  exists(id: CustomerId): Promise<boolean>;
}

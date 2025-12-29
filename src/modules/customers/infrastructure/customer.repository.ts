import type { Low } from "lowdb";
import type { DatabaseSchema } from "#infrastructure/persistence/database.ts";
import type { Customer } from "../domain/customer.entity.ts";
import type { ICustomerRepository } from "../domain/customer.repository.ts";
import type { CustomerId } from "../domain/value-objects/customer-id.vo.ts";
import { CustomerMapper } from "./customer.mapper.ts";

export class CustomerRepository implements ICustomerRepository {
  constructor(private readonly db: Low<DatabaseSchema>) {}

  async findById(id: CustomerId): Promise<Customer | null> {
    await this.db.read();
    const schema = this.db.data.customers.find((customer) => customer.id === id.value);

    if (!schema) {
      return null;
    }

    return CustomerMapper.toDomain(schema);
  }

  async save(customer: Customer): Promise<void> {
    await this.db.read();

    const schema = CustomerMapper.toSchema(customer);
    const index = this.db.data.customers.findIndex((customer) => customer.id === schema.id);

    if (index === -1) {
      this.db.data.customers.push(schema);
    } else {
      this.db.data.customers[index] = schema;
    }

    await this.db.write();
  }

  async exists(id: CustomerId): Promise<boolean> {
    await this.db.read();
    return this.db.data.customers.some((customer) => customer.id === id.value);
  }
}

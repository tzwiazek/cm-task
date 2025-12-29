import { unwrapOrThrow } from "#shared/domain/result.ts";
import { Customer } from "../domain/customer.entity.ts";
import { CustomerId } from "../domain/value-objects/customer-id.vo.ts";
import { Location } from "../domain/value-objects/location.vo.ts";

export interface CustomerSchema {
  id: string;
  name: string;
  location: string;
}

export class CustomerMapper {
  static toDomain(schema: CustomerSchema): Customer {
    const id = unwrapOrThrow(CustomerId.create(schema.id), "customer id", schema.id);
    const location = unwrapOrThrow(Location.create(schema.location), "location", schema.location);

    return Customer.reconstitute({
      id,
      name: schema.name,
      location,
    });
  }

  static toSchema(customer: Customer): CustomerSchema {
    return {
      id: customer.id.value,
      name: customer.name,
      location: customer.location.value,
    };
  }
}

import { CustomerId } from "./value-objects/customer-id.vo.ts";
import type { Location } from "./value-objects/location.vo.ts";

interface CustomerProps {
  id: CustomerId;
  name: string;
  location: Location;
}

export class Customer {
  private constructor(private readonly props: CustomerProps) {}

  static create(name: string, location: Location): Customer {
    return new Customer({
      id: CustomerId.generate(),
      name,
      location,
    });
  }

  static reconstitute(props: CustomerProps): Customer {
    return new Customer(props);
  }

  get id(): CustomerId {
    return this.props.id;
  }

  get name(): string {
    return this.props.name;
  }

  get location(): Location {
    return this.props.location;
  }

  equals(other: Customer): boolean {
    return this.props.id.equals(other.props.id);
  }
}

import { ValidationError } from "#shared/domain/domain-error.ts";
import { err, ok, type Result } from "#shared/domain/result.ts";

export enum LocationType {
  US = "US",
  EU = "EU",
  ASIA = "ASIA",
}

export const LOCATION_PRICING_ADJUSTMENTS: Record<LocationType, number> = {
  [LocationType.US]: 0,
  [LocationType.EU]: 15,
  [LocationType.ASIA]: -5,
};

export class Location {
  private constructor(public readonly value: LocationType) {}

  static create(value: string): Result<Location, ValidationError> {
    const upperValue = value.toUpperCase();

    if (!Object.values(LocationType).includes(upperValue as LocationType)) {
      const validLocations = Object.values(LocationType).join(", ");
      return err(new ValidationError(`Invalid location. Valid locations: ${validLocations}`));
    }

    return ok(new Location(upperValue as LocationType));
  }

  static readonly US = new Location(LocationType.US);
  static readonly EU = new Location(LocationType.EU);
  static readonly ASIA = new Location(LocationType.ASIA);

  equals(other: Location): boolean {
    return this.value === other.value;
  }

  getPricingAdjustment(): number {
    return LOCATION_PRICING_ADJUSTMENTS[this.value];
  }
}

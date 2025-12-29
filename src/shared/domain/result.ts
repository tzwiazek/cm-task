export type Result<T, E> = Ok<T, E> | Err<T, E>;

export class Ok<T, E> {
  readonly _tag = "Ok" as const;
  constructor(readonly value: T) {}
  isOk(): this is Ok<T, E> {
    return true;
  }
  isErr(): this is Err<T, E> {
    return false;
  }
}

export class Err<T, E> {
  readonly _tag = "Err" as const;
  constructor(readonly error: E) {}
  isOk(): this is Ok<T, E> {
    return false;
  }
  isErr(): this is Err<T, E> {
    return true;
  }
}

export const ok = <T, E = never>(value: T): Result<T, E> => new Ok(value);
export const err = <T = never, E = unknown>(error: E): Result<T, E> => new Err(error);

export function unwrapOrThrow<T>(result: Result<T, unknown>, field: string, value: unknown): T {
  if (result.isErr()) {
    throw new Error(`Invalid ${field} in DB: ${value}`);
  }
  return result.value;
}

import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { DomainError } from "../../shared/domain/domain-error.ts";

export function errorHandler(
  error: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (error instanceof DomainError) {
    const statusCode = getStatusCodeForDomainError(error.code);
    res.status(statusCode).json({
      error: error.message,
      code: error.code,
    });
    return;
  }

  if (error instanceof ZodError) {
    res.status(400).json({
      error: error.issues[0]?.message ?? "Validation error",
      code: "VALIDATION_ERROR",
    });
    return;
  }

  res.status(500).json({
    error: "Internal server error",
    code: "INTERNAL_ERROR",
  });
}

const ERROR_STATUS_CODES: Record<string, number> = {
  PRODUCT_NOT_FOUND: 404,
  CUSTOMER_NOT_FOUND: 404,
  PRODUCT_NOT_FOUND_FOR_ORDER: 404,
  VALIDATION_ERROR: 400,
  INSUFFICIENT_STOCK: 400,
  INSUFFICIENT_STOCK_FOR_ORDER: 400,
  EMPTY_ORDER: 400,
};

function getStatusCodeForDomainError(code: string): number {
  return ERROR_STATUS_CODES[code] ?? 500;
}

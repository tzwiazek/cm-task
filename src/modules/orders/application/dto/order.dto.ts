export interface OrderLineDTO {
  productId: string;
  productName: string;
  category: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface AppliedDiscountDTO {
  type: string;
  percentage: number;
  description: string;
}

export interface OrderDTO {
  id: string;
  customerId: string;
  lines: OrderLineDTO[];
  subtotal: number;
  total: number;
  appliedDiscount: AppliedDiscountDTO | null;
  totalQuantity: number;
  createdAt: string;
}

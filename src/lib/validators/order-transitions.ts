import type { OrderStatus } from "@/types/marketplace";

export const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  pending_payment: ["payment_submitted", "cancelled"],
  payment_submitted: ["payment_verified", "rejected", "cancelled"],
  payment_verified: ["processing", "completed", "cancelled"],
  processing: ["completed", "cancelled"],
  rejected: ["payment_submitted", "cancelled"],
  completed: [],
  cancelled: [],
};

export function isValidOrderStatusTransition(
  currentStatus: OrderStatus,
  nextStatus: OrderStatus
): boolean {
  if (currentStatus === nextStatus) return true;
  return ORDER_STATUS_TRANSITIONS[currentStatus].includes(nextStatus);
}

export function getAllowedNextOrderStatuses(
  currentStatus: OrderStatus
): readonly OrderStatus[] {
  return ORDER_STATUS_TRANSITIONS[currentStatus];
}

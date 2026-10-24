// Order status names shared by the account, tracking and admin views.

export const ORDER_STATUSES = [
  { id: 'placed', label: 'Placed' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'in_production', label: 'Hand-crafting' },
  { id: 'dispatched', label: 'Out for dispatch' },
  { id: 'delivered', label: 'Delivered' }
];

export const EXIT_STATUSES = {
  payment_failed: 'Payment failed',
  cancelled: 'Cancelled'
};

export function statusLabel(id) {
  return ORDER_STATUSES.find(s => s.id === id)?.label || EXIT_STATUSES[id] || id;
}

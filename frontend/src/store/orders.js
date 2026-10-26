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

// Headline and explanation shown on the tracking card for each status
export const STATUS_DETAILS = {
  placed: { icon: 'receipt_long', title: 'Reservation received', message: 'We have your reservation and are confirming your delivery slot.' },
  confirmed: { icon: 'verified', title: 'Confirmed', message: 'Your slot is secured. Hand-crafting begins on the morning of delivery.' },
  in_production: { icon: 'cooking', title: 'Being hand-crafted', message: 'Our pâtissiers are layering your tiramisu in the kitchen right now.' },
  dispatched: { icon: 'local_shipping', title: 'Out for chilled delivery', message: 'Your courier is on the way, keeping everything at 4°C.' },
  delivered: { icon: 'home', title: 'Delivered', message: 'Enjoy within 72 hours, chilled.' },
  cancelled: { icon: 'cancel', title: 'Cancelled', message: 'This reservation was cancelled. Any bKash payment is refunded.' },
  payment_failed: { icon: 'error', title: 'Payment failed', message: 'The payment did not go through, so this reservation was not placed.' }
};

export function statusLabel(id) {
  return ORDER_STATUSES.find(s => s.id === id)?.label || EXIT_STATUSES[id] || id;
}

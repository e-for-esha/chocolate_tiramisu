// Local order book kept in localStorage until the backend takes over (Phase 3).
const STORAGE_KEY = 'tiramisu.orders';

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

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function writeAll(orders) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // storage unavailable (private mode); orders live only for this visit
  }
}

export function generateOrderNumber() {
  const taken = new Set(readAll().map(o => o.number));
  let number;
  do {
    number = 'ESH-' + Math.floor(100000 + Math.random() * 900000);
  } while (taken.has(number));
  return number;
}

export function saveOrder(order) {
  const orders = readAll().filter(o => o.number !== order.number);
  orders.unshift(order);
  writeAll(orders);
  return order;
}

export function ordersForEmail(email) {
  const target = (email || '').trim().toLowerCase();
  return readAll().filter(o => o.email.toLowerCase() === target);
}

export function findOrder(number, email) {
  const cleanNumber = (number || '').trim().toUpperCase();
  return readAll().find(o => o.number === cleanNumber && o.email.toLowerCase() === (email || '').trim().toLowerCase()) || null;
}

export function allOrders() {
  return readAll();
}

export function updateOrderStatus(number, status) {
  const orders = readAll();
  const order = orders.find(o => o.number === number);
  if (!order) return null;
  order.status = status;
  order.events.push({ status, at: new Date().toISOString() });
  writeAll(orders);
  return order;
}

export function updateOrderPayment(number, paymentStatus) {
  const orders = readAll();
  const order = orders.find(o => o.number === number);
  if (!order) return null;
  order.paymentStatus = paymentStatus;
  writeAll(orders);
  return order;
}

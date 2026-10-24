export const ZONES = [
  { id: 'gulshan-banani', name: 'Gulshan / Banani', service: 'Chilled Express', feeBdt: 480, feeUsd: 5 },
  { id: 'dhanmondi-lalmatia', name: 'Dhanmondi / Lalmatia', service: 'Chilled Express', feeBdt: 480, feeUsd: 5 },
  { id: 'baridhara', name: 'Baridhara Diplomatic Zone', service: 'Priority Chilled', feeBdt: 580, feeUsd: 6 },
  { id: 'uttara', name: 'Uttara Sector 1-13', service: 'Chilled Van', feeBdt: 680, feeUsd: 7 }
];

export const TIME_WINDOWS = [
  { id: 'morning', label: 'Morning Batch (10:00 AM - 1:00 PM)', subtext: 'Fresh from dawn baking' },
  { id: 'afternoon', label: 'Afternoon Batch (2:00 PM - 5:00 PM)', subtext: 'Post-meridian cold dispatch' },
  { id: 'evening', label: 'Evening Chilled Dispatch (6:00 PM - 9:00 PM)', subtext: 'Dinner salon service' }
];

export const MAX_DAYS_AHEAD = 14;

export function findZone(id) {
  return ZONES.find(z => z.id === id) || ZONES[0];
}

export function findTimeWindow(id) {
  return TIME_WINDOWS.find(w => w.id === id) || TIME_WINDOWS[0];
}

// Local calendar date as YYYY-MM-DD (toISOString would shift to UTC)
function isoDate(date) {
  const pad = n => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Deliveries start tomorrow and can be booked up to two weeks ahead
export function deliveryDateRange() {
  const first = new Date();
  first.setDate(first.getDate() + 1);
  const last = new Date();
  last.setDate(last.getDate() + MAX_DAYS_AHEAD);
  return { min: isoDate(first), max: isoDate(last) };
}

// Accepts 01XXXXXXXXX, 8801XXXXXXXXX or +8801XXXXXXXXX once spaces and dashes are removed
export const BD_PHONE_PATTERN = '(\\+?88)?01[3-9][0-9]{8}';

export function normalizePhone(value) {
  return value.replace(/[\s-]/g, '');
}

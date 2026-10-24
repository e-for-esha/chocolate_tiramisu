// Delivery zones, time windows, bookable dates and per-date slot availability from the API.
import { api, query } from '../api.js';

export const delivery = {
  zones: [],
  windows: [],
  dates: null, // { min, max, blocked }
  slots: {} // date -> [{ id, label, subtext, available, reason }]
};

export async function loadDeliveryOptions() {
  const [zones, windows, dates] = await Promise.all([
    api.get('/delivery/zones'),
    api.get('/delivery/windows'),
    api.get('/delivery/dates')
  ]);
  delivery.zones = zones.zones;
  delivery.windows = windows.windows;
  delivery.dates = dates;
}

export async function loadSlots(date) {
  if (!date) return [];
  const data = await api.get('/delivery/slots' + query({ date }));
  delivery.slots[date] = data.slots;
  return data.slots;
}

export function findZone(id) {
  return delivery.zones.find(z => z.id === id) || delivery.zones[0] || null;
}

export function findWindow(id) {
  return delivery.windows.find(w => w.id === id) || null;
}

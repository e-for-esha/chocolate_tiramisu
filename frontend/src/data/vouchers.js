export const VOUCHERS = [
  { code: 'WELCOME10', type: 'percent', percent: 10, description: '10% off the tray' },
  { code: 'ESHA2025', type: 'fixed', amountBdt: 400, amountUsd: 10, description: '৳400 / $10 off' }
];

export function findVoucher(code) {
  return VOUCHERS.find(v => v.code === (code || '').trim().toUpperCase()) || null;
}

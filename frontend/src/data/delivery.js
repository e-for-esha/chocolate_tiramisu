// Accepts 01XXXXXXXXX, 8801XXXXXXXXX or +8801XXXXXXXXX once spaces and dashes are removed
export const BD_PHONE_PATTERN = '(\\+?88)?01[3-9][0-9]{8}';

export function normalizePhone(value) {
  return value.replace(/[\s-]/g, '');
}

// Anything a user typed must go through this before landing in innerHTML.
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatProductPrice(product, currency) {
  if (currency === 'BDT') return `৳${product.priceBdt.toLocaleString()}`;
  return `$${product.priceUsd ?? Math.round(product.price * 0.9)}`;
}

export const RIBBONS = [
  { color: '#241913', name: 'Espresso' },
  { color: '#fed0bd', name: 'Raw Linen' },
  { color: '#f3bd7b', name: 'Caramel' }
];

export function ribbonName(color) {
  return RIBBONS.find(r => r.color === color)?.name || 'Custom';
}

// Small detail block for a custom tasting box, shared by cart and checkout.
export function renderBoxDetails(boxConfig, compact = false) {
  if (!boxConfig) return '';
  const textSize = compact ? 'text-[11px]' : 'text-[12px]';
  return `
    <div class="mt-1.5 flex flex-col gap-0.5 font-body-sm ${textSize} text-[#4e4540]">
      <span><span class="font-semibold text-[#1b1c1a]">Flavors:</span> ${boxConfig.slots.map(escapeHtml).join(', ')}</span>
      <span><span class="font-semibold text-[#1b1c1a]">Ribbon:</span> ${ribbonName(boxConfig.ribbon)}${boxConfig.waxSeal ? ' • Gold wax seal' : ''}</span>
      ${boxConfig.cardMessage ? `<span class="italic">“${escapeHtml(boxConfig.cardMessage)}”</span>` : ''}
    </div>
  `;
}

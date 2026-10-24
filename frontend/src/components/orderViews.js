import { state } from '../state.js';
import { escapeHtml, renderBoxDetails, ribbonName } from '../utils.js';
import { ORDER_STATUSES, EXIT_STATUSES, statusLabel } from '../store/orders.js';

export function formatOrderTotal(order) {
  return state.currency === 'BDT'
    ? `৳${order.totals.totalBdt.toLocaleString()}`
    : `$${order.totals.totalUsd.toFixed(2)}`;
}

export function isActiveOrder(order) {
  return !['delivered', 'cancelled', 'payment_failed'].includes(order.status);
}

function formatDateTime(iso) {
  return new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function paymentLabel(order) {
  if (order.method === 'COD') {
    return order.paymentStatus === 'paid' ? 'Cash on Delivery • collected' : 'Cash on Delivery • due on delivery';
  }
  if (order.paymentStatus === 'refunded') return 'bKash • refunded';
  return `bKash • ${order.paymentStatus === 'paid' ? `paid (${order.trxId})` : order.paymentStatus}`;
}

// Five-step progress for live orders; a single notice for failed or cancelled ones
export function renderOrderTimeline(order) {
  if (EXIT_STATUSES[order.status]) {
    return `
      <div class="flex items-center gap-2 rounded-lg bg-[#ffdad6]/60 px-4 py-3 font-body-sm text-[13px] text-[#93000a]">
        <span class="material-symbols-outlined text-[18px]">cancel</span>
        <span>${EXIT_STATUSES[order.status]}</span>
      </div>
    `;
  }
  const currentIndex = ORDER_STATUSES.findIndex(s => s.id === order.status);
  const reachedAt = id => order.events.find(e => e.status === id)?.at;

  return `
    <ol class="grid grid-cols-5 gap-1" aria-label="Order progress">
      ${ORDER_STATUSES.map((step, i) => {
        const done = i <= currentIndex;
        const at = reachedAt(step.id);
        return `
          <li class="flex flex-col gap-1.5" ${i === currentIndex ? 'aria-current="step"' : ''}>
            <span class="h-1.5 rounded-full ${done ? 'bg-[#785748]' : 'bg-[#eae8e5]'}"></span>
            <span class="font-body-sm text-[11px] leading-tight ${i === currentIndex ? 'font-semibold text-[#1b1c1a]' : done ? 'text-[#4e4540]' : 'text-[#80756f]'}">${step.label}</span>
            ${at ? `<span class="font-body-sm text-[10px] text-[#80756f]">${formatDateTime(at)}</span>` : ''}
          </li>
        `;
      }).join('')}
    </ol>
  `;
}

// Full order details: items, delivery, payment, gift note
export function renderOrderDetails(order) {
  return `
    <div class="flex flex-col gap-3 font-body-sm text-[13px] text-[#4e4540]">
      <ul class="flex flex-col gap-2">
        ${order.items.map(item => `
          <li class="flex flex-col">
            <div class="flex justify-between gap-3">
              <span class="text-[#1b1c1a]">${escapeHtml(item.name)} × ${item.quantity}</span>
              <span>${state.currency === 'BDT' ? `৳${(item.priceBdt * item.quantity).toLocaleString()}` : `$${(item.priceUsd * item.quantity).toFixed(2)}`}</span>
            </div>
            ${renderBoxDetails(item.boxConfig, true)}
          </li>
        `).join('')}
      </ul>
      <div class="grid grid-cols-1 gap-2 border-t border-[#eae8e5] pt-3 sm:grid-cols-2">
        <div>
          <span class="block font-label-uppercase text-[10px] text-[#80756f]">Deliver to</span>
          <span class="text-[#1b1c1a]">${escapeHtml(order.recipientName)}</span><br/>
          ${escapeHtml(order.address)}, ${escapeHtml(order.zoneName)}<br/>
          ${escapeHtml(order.date)} • ${escapeHtml(order.timeWindow)}
        </div>
        <div>
          <span class="block font-label-uppercase text-[10px] text-[#80756f]">Payment</span>
          ${escapeHtml(paymentLabel(order))}<br/>
          ${order.voucher ? `Voucher ${escapeHtml(order.voucher)}<br/>` : ''}
          <span class="font-semibold text-[#1b1c1a]">Total ${formatOrderTotal(order)}</span>
        </div>
      </div>
      ${order.giftNote ? `
        <div class="border-t border-[#eae8e5] pt-3">
          <span class="block font-label-uppercase text-[10px] text-[#80756f]">Gift note • ${ribbonName(order.ribbonColor)} ribbon</span>
          <span class="italic">“${escapeHtml(order.giftNote)}”</span>
        </div>
      ` : ''}
    </div>
  `;
}

// Compact collapsible row used in the order history list
export function renderOrderRow(order, { canCancel = false } = {}) {
  return `
    <details class="group rounded-lg border border-[#eae8e5] bg-white">
      <summary class="flex cursor-pointer list-none items-center justify-between gap-3 p-4">
        <div class="flex flex-col">
          <span class="font-mono text-[13px] font-bold text-[#1b1c1a]">${order.number}</span>
          <span class="font-body-sm text-[12px] text-[#80756f]">Delivery ${escapeHtml(order.date)} • ${order.items.reduce((n, i) => n + i.quantity, 0)} items</span>
        </div>
        <div class="flex items-center gap-3">
          <span class="rounded-full bg-[#f0edea] px-2.5 py-1 font-body-sm text-[11px] font-medium text-[#4e4540]">${statusLabel(order.status)}</span>
          <span class="font-caption-price text-[14px] font-bold text-[#1b1c1a]">${formatOrderTotal(order)}</span>
          <span class="material-symbols-outlined text-[18px] text-[#80756f] transition-transform group-open:rotate-180">expand_more</span>
        </div>
      </summary>
      <div class="flex flex-col gap-4 border-t border-[#eae8e5] p-4">
        ${renderOrderTimeline(order)}
        ${renderOrderDetails(order)}
        ${canCancel && ['placed', 'confirmed'].includes(order.status) ? `
          <button data-cancel-order="${order.number}" class="self-start rounded border border-[#ba1a1a] px-3 py-1.5 font-label-interactive text-[12px] text-[#ba1a1a] hover:bg-[#ffdad6]">Cancel order</button>
        ` : ''}
      </div>
    </details>
  `;
}

import { state } from '../state.js';
import { escapeHtml, renderBoxDetails, ribbonName } from '../utils.js';
import { ORDER_STATUSES, EXIT_STATUSES, STATUS_DETAILS, statusLabel } from '../store/orders.js';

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

// Step-by-step tracker: vertical on phones, a row of steps from md up
function renderOrderTracker(order) {
  const currentIndex = ORDER_STATUSES.findIndex(s => s.id === order.status);
  const reachedAt = id => order.events.find(e => e.status === id)?.at;
  return `
    <ol class="flex flex-col md:grid md:grid-cols-5 md:gap-2" aria-label="Order progress">
      ${ORDER_STATUSES.map((step, i) => {
        const done = i < currentIndex;
        const current = i === currentIndex;
        const at = reachedAt(step.id);
        const dot = done || current
          ? `bg-[#785748] text-white ${current ? 'ring-4 ring-[#f3ded4]' : ''}`
          : 'border-2 border-[#d1c4bd] bg-white text-[#80756f]';
        return `
          <li class="relative flex gap-3 pb-5 last:pb-0 md:flex-col md:gap-2 md:pb-0" ${current ? 'aria-current="step"' : ''}>
            ${i < ORDER_STATUSES.length - 1 ? `<span aria-hidden="true" class="absolute left-[15px] top-8 bottom-0 w-0.5 md:left-8 md:-right-2 md:top-[15px] md:bottom-auto md:h-0.5 md:w-auto ${i < currentIndex ? 'bg-[#785748]' : 'bg-[#eae8e5]'}"></span>` : ''}
            <span class="relative z-10 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${dot}">
              <span class="material-symbols-outlined text-[16px]" aria-hidden="true">${done ? 'check' : STATUS_DETAILS[step.id].icon}</span>
            </span>
            <span class="flex flex-col pt-1 md:pt-0">
              <span class="font-body-sm text-[13px] leading-tight ${current ? 'font-semibold text-[#1b1c1a]' : done ? 'text-[#4e4540]' : 'text-[#80756f]'}">${step.label}</span>
              <span class="font-body-sm text-[11px] text-[#80756f]">${at ? formatDateTime(at) : current ? 'Now' : done ? '' : 'Upcoming'}</span>
            </span>
          </li>
        `;
      }).join('')}
    </ol>
  `;
}

// Tracking card for one order: where it is now, the steps, when it arrives, and its details.
// refresh names the data-refresh-* hook the page wires to reload the status.
export function renderTrackingCard(order, { canCancel = false, refresh = '' } = {}) {
  const detail = STATUS_DETAILS[order.status] || { icon: 'info', title: statusLabel(order.status), message: '' };
  const exited = !!EXIT_STATUSES[order.status];
  const itemCount = order.items.reduce((n, i) => n + i.quantity, 0);
  return `
    <article class="flex flex-col gap-5 rounded-xl border border-[#d1c4bd] bg-white p-5 md:p-6">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div class="flex flex-col">
          <span class="font-label-uppercase text-[10px] tracking-widest text-[#80756f]">Reservation</span>
          <span class="font-mono text-[16px] font-bold text-[#1b1c1a]">${order.number}</span>
        </div>
        <span class="rounded-full px-3 py-1 font-body-sm text-[12px] font-medium ${exited ? 'bg-[#ffdad6] text-[#93000a]' : order.status === 'delivered' ? 'bg-[#e3efe0] text-[#1f4d1a]' : 'bg-[#f3ded4] text-[#785748]'}">${statusLabel(order.status)}</span>
      </div>

      <div class="flex items-start gap-3 rounded-lg ${exited ? 'bg-[#ffdad6]/50' : 'bg-[#f6f3f0]'} p-4">
        <span class="material-symbols-outlined text-[26px] ${exited ? 'text-[#93000a]' : 'text-[#785748]'}" aria-hidden="true">${detail.icon}</span>
        <div class="flex flex-col gap-0.5">
          <h3 class="font-display-hero text-[19px] leading-snug text-[#1b1c1a]">${detail.title}</h3>
          <p class="font-body-sm text-[13px] text-[#4e4540]">${detail.message}</p>
        </div>
      </div>

      ${exited ? '' : renderOrderTracker(order)}

      <div class="grid grid-cols-1 gap-3 border-t border-[#eae8e5] pt-4 font-body-sm text-[13px] sm:grid-cols-3">
        <div class="flex flex-col">
          <span class="font-label-uppercase text-[10px] text-[#80756f]">${order.status === 'delivered' ? 'Delivered on' : 'Arriving'}</span>
          <span class="font-semibold text-[#1b1c1a]">${escapeHtml(order.date)}</span>
          <span class="text-[#4e4540]">${escapeHtml(order.timeWindow)}</span>
        </div>
        <div class="flex flex-col">
          <span class="font-label-uppercase text-[10px] text-[#80756f]">Deliver to</span>
          <span class="text-[#1b1c1a]">${escapeHtml(order.recipientName)}</span>
          <span class="text-[#4e4540]">${escapeHtml(order.zoneName)}</span>
        </div>
        <div class="flex flex-col">
          <span class="font-label-uppercase text-[10px] text-[#80756f]">Total</span>
          <span class="font-semibold text-[#1b1c1a]">${formatOrderTotal(order)}</span>
          <span class="text-[#4e4540]">${itemCount} item${itemCount === 1 ? '' : 's'} • ${order.method === 'COD' ? 'Cash on Delivery' : 'bKash'}</span>
        </div>
      </div>

      <details class="group rounded-lg border border-[#eae8e5]">
        <summary class="flex cursor-pointer list-none items-center justify-between p-3 font-label-interactive text-[13px] text-[#1b1c1a]">
          Order details
          <span class="material-symbols-outlined text-[18px] text-[#80756f] transition-transform group-open:rotate-180">expand_more</span>
        </summary>
        <div class="border-t border-[#eae8e5] p-3">${renderOrderDetails(order)}</div>
      </details>

      ${(canCancel && ['placed', 'confirmed'].includes(order.status)) || refresh ? `
        <div class="flex flex-wrap gap-2">
          ${refresh ? `<button data-refresh-${refresh} class="inline-flex items-center gap-1.5 rounded border border-[#d1c4bd] bg-white px-3 py-1.5 font-label-interactive text-[12px] text-[#1b1c1a] hover:bg-[#eae8e5] disabled:cursor-wait disabled:opacity-60" type="button"><span class="material-symbols-outlined text-[16px]">refresh</span>Refresh status</button>` : ''}
          ${canCancel && ['placed', 'confirmed'].includes(order.status) ? `<button data-cancel-order="${order.number}" class="rounded border border-[#ba1a1a] px-3 py-1.5 font-label-interactive text-[12px] text-[#ba1a1a] hover:bg-[#ffdad6]" type="button">Cancel order</button>` : ''}
        </div>
      ` : ''}
    </article>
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

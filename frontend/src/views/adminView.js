import { state } from '../state.js';
import { escapeHtml } from '../utils.js';
import { catalog } from '../store/catalog.js';
import { VOUCHERS } from '../data/vouchers.js';
import { delivery } from '../store/delivery.js';
import { allOrders, ORDER_STATUSES, EXIT_STATUSES, statusLabel } from '../store/orders.js';
import { formatOrderTotal, renderOrderDetails } from '../components/orderViews.js';

export const ADMIN_TABS = [
  { id: 'orders', label: 'Orders' },
  { id: 'products', label: 'Products' },
  { id: 'vouchers', label: 'Vouchers' },
  { id: 'delivery', label: 'Delivery' },
  { id: 'outbox', label: 'Outbox' }
];

export let adminState = { tab: 'orders', status: 'active', date: '' };

export function setAdminState(updates) {
  Object.assign(adminState, updates);
}

export function isAdmin() {
  return state.user?.role === 'admin';
}

// The next step staff can move an order to, or null at the end of the line
export function nextStatus(order) {
  const index = ORDER_STATUSES.findIndex(s => s.id === order.status);
  if (index < 1 || index >= ORDER_STATUSES.length - 1) return null;
  return ORDER_STATUSES[index + 1];
}

export function canCancel(order) {
  return ['placed', 'confirmed'].includes(order.status);
}

const th = 'px-3 py-2 text-left font-label-uppercase text-[10px] tracking-wider text-[#80756f]';
const td = 'px-3 py-3 align-top font-body-sm text-[13px] text-[#1b1c1a]';
const smallBtn = 'rounded px-2.5 py-1.5 font-label-interactive text-[11px] uppercase tracking-wider';

function filteredOrders() {
  return allOrders().filter(order => {
    if (adminState.status === 'active' && (EXIT_STATUSES[order.status] || order.status === 'delivered')) return false;
    if (!['active', 'all'].includes(adminState.status) && order.status !== adminState.status) return false;
    if (adminState.date && order.date !== adminState.date) return false;
    return true;
  });
}

function renderOrdersTab() {
  const orders = filteredOrders();
  const statusOptions = [
    ['active', 'Active'], ['all', 'All'],
    ...ORDER_STATUSES.map(s => [s.id, s.label]),
    ...Object.entries(EXIT_STATUSES)
  ];
  return `
    <div class="flex flex-wrap items-end gap-3">
      <label class="flex flex-col gap-1 font-body-sm text-[12px] text-[#4e4540]">Status
        <select id="admin-status-filter" class="rounded border border-[#d1c4bd] bg-white px-3 py-2 text-[13px]">
          ${statusOptions.map(([id, label]) => `<option value="${id}" ${adminState.status === id ? 'selected' : ''}>${label}</option>`).join('')}
        </select>
      </label>
      <label class="flex flex-col gap-1 font-body-sm text-[12px] text-[#4e4540]">Delivery date
        <input id="admin-date-filter" type="date" value="${adminState.date}" class="rounded border border-[#d1c4bd] bg-white px-3 py-2 text-[13px]"/>
      </label>
      ${adminState.date ? `<button id="admin-clear-date" class="${smallBtn} border border-[#d1c4bd] bg-white">Clear date</button>` : ''}
      <span class="ml-auto font-body-sm text-[12px] text-[#80756f]">${orders.length} order${orders.length === 1 ? '' : 's'}</span>
    </div>
    ${orders.length === 0 ? `
      <p class="rounded-lg border border-[#eae8e5] bg-white p-6 text-center font-body-sm text-[13px] text-[#80756f]">No orders match these filters.</p>
    ` : `
      <div class="flex flex-col gap-3">
        ${orders.map(order => {
          const next = nextStatus(order);
          const codDue = order.method === 'COD' && order.paymentStatus === 'due_on_delivery' && order.status === 'delivered';
          return `
            <details class="rounded-lg border border-[#eae8e5] bg-white">
              <summary class="grid cursor-pointer list-none grid-cols-2 gap-2 p-4 md:grid-cols-[1fr_1.2fr_1fr_auto] md:items-center">
                <span class="flex flex-col">
                  <span class="font-mono text-[13px] font-bold">${order.number}</span>
                  <span class="font-body-sm text-[12px] text-[#80756f]">${escapeHtml(order.recipientName)}</span>
                </span>
                <span class="font-body-sm text-[12px] text-[#4e4540]">${escapeHtml(order.date)} • ${escapeHtml(order.timeWindow)}<br/>${escapeHtml(order.zoneName)}</span>
                <span class="flex flex-col font-body-sm text-[12px]">
                  <span class="font-semibold">${formatOrderTotal(order)}</span>
                  <span class="text-[#80756f]">${order.method} • ${order.paymentStatus.replaceAll('_', ' ')}</span>
                </span>
                <span class="rounded-full bg-[#f0edea] px-2.5 py-1 text-center font-body-sm text-[11px] font-medium">${statusLabel(order.status)}</span>
              </summary>
              <div class="flex flex-col gap-4 border-t border-[#eae8e5] p-4">
                <div class="flex flex-wrap gap-2">
                  ${next ? `<button data-admin-advance="${order.number}" data-next="${next.id}" class="${smallBtn} bg-[#000000] text-white hover:bg-[#785748]">Mark ${next.label}</button>` : ''}
                  ${codDue ? `<button data-admin-cod-paid="${order.number}" class="${smallBtn} bg-[#785748] text-white">Mark cash collected</button>` : ''}
                  ${canCancel(order) ? `<button data-admin-cancel="${order.number}" class="${smallBtn} border border-[#ba1a1a] text-[#ba1a1a] hover:bg-[#ffdad6]">Cancel order</button>` : ''}
                </div>
                <div class="font-body-sm text-[12px] text-[#4e4540]">${escapeHtml(order.email)} • ${escapeHtml(order.phone)}${order.instructions ? ` • “${escapeHtml(order.instructions)}”` : ''}</div>
                ${renderOrderDetails(order)}
              </div>
            </details>
          `;
        }).join('')}
      </div>
    `}
  `;
}

function renderProductsTab() {
  return `
    <p class="font-body-sm text-[12px] text-[#80756f]">${catalog.total} products. Editing is enabled once the admin API is connected.</p>
    <div class="overflow-x-auto rounded-lg border border-[#eae8e5] bg-white">
      <table class="w-full min-w-[640px]">
        <thead class="border-b border-[#eae8e5]"><tr>
          <th class="${th}">Product</th><th class="${th}">Category</th><th class="${th}">Portion</th><th class="${th}">Price (৳)</th><th class="${th}">Rating</th>
        </tr></thead>
        <tbody class="divide-y divide-[#eae8e5]">
          ${catalog.items.map(p => `
            <tr>
              <td class="${td}">${escapeHtml(p.name)}<br/><span class="text-[11px] text-[#80756f]">${escapeHtml(p.edition)}</span></td>
              <td class="${td}">${p.category}</td>
              <td class="${td}">${p.portion}</td>
              <td class="${td}">${p.priceBdt.toLocaleString()}</td>
              <td class="${td}">${p.rating} (${p.reviews})</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function renderVouchersTab() {
  return `
    <div class="overflow-x-auto rounded-lg border border-[#eae8e5] bg-white">
      <table class="w-full min-w-[480px]">
        <thead class="border-b border-[#eae8e5]"><tr>
          <th class="${th}">Code</th><th class="${th}">Type</th><th class="${th}">Discount</th>
        </tr></thead>
        <tbody class="divide-y divide-[#eae8e5]">
          ${VOUCHERS.map(v => `
            <tr>
              <td class="${td} font-mono font-bold">${v.code}</td>
              <td class="${td}">${v.type}</td>
              <td class="${td}">${v.description}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function renderDeliveryTab() {
  return `
    <div class="overflow-x-auto rounded-lg border border-[#eae8e5] bg-white">
      <table class="w-full min-w-[480px]">
        <thead class="border-b border-[#eae8e5]"><tr>
          <th class="${th}">Zone</th><th class="${th}">Service</th><th class="${th}">Fee</th>
        </tr></thead>
        <tbody class="divide-y divide-[#eae8e5]">
          ${delivery.zones.map(z => `
            <tr><td class="${td}">${z.name}</td><td class="${td}">${z.service}</td><td class="${td}">৳${z.feeBdt} / $${z.feeUsd.toFixed(2)}</td></tr>
          `).join('')}
        </tbody>
      </table>
    </div>
    <p class="font-body-sm text-[12px] text-[#80756f]">Time windows: ${delivery.windows.map(w => w.label).join(' • ')}. Per-window capacity is managed once the backend is connected.</p>
  `;
}

function renderOutboxTab() {
  return `
    <p class="rounded-lg border border-[#eae8e5] bg-white p-6 text-center font-body-sm text-[13px] text-[#80756f]">
      Simulated emails and SMS (order confirmations, status updates, password resets) will appear here once the backend is connected.
    </p>
  `;
}

export function renderAdminView() {
  if (!isAdmin()) {
    return `
      <div class="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
        <span class="material-symbols-outlined text-[40px] text-[#785748]">lock</span>
        <h1 class="font-display-hero text-[28px]">Staff only</h1>
        <p class="font-body-md text-[14px] text-[#4e4540]">Sign in with an admin account to open the console.</p>
        <button data-nav="account" class="rounded bg-[#000000] px-6 py-3 font-label-interactive text-[13px] uppercase tracking-wider text-white">Go to sign in</button>
      </div>
    `;
  }

  const body = {
    orders: renderOrdersTab,
    products: renderProductsTab,
    vouchers: renderVouchersTab,
    delivery: renderDeliveryTab,
    outbox: renderOutboxTab
  }[adminState.tab]();

  return `
    <div class="w-full px-4 md:px-8 lg:px-16 py-10 md:py-14">
      <div class="flex flex-col gap-6">
        <div class="flex flex-col gap-1">
          <span class="font-label-uppercase text-[11px] tracking-widest uppercase text-[#785748] font-bold">Atelier Console</span>
          <h1 class="font-display-hero text-[30px] md:text-[40px] text-[#1b1c1a] leading-tight">Admin</h1>
        </div>
        <div class="flex gap-1 overflow-x-auto rounded-lg bg-[#eae8e5] p-1" role="tablist">
          ${ADMIN_TABS.map(tab => `
            <button data-admin-tab="${tab.id}" role="tab" aria-selected="${adminState.tab === tab.id}" class="flex-1 whitespace-nowrap rounded-md px-4 py-2 font-label-interactive text-[13px] ${adminState.tab === tab.id ? 'bg-white font-semibold text-[#1b1c1a] shadow-xs' : 'text-[#4e4540] hover:text-[#1b1c1a]'}">${tab.label}</button>
          `).join('')}
        </div>
        <div class="flex flex-col gap-4">${body}</div>
      </div>
    </div>
  `;
}

import { state, showToast } from '../state.js';
import { api, query } from '../api.js';
import { escapeHtml } from '../utils.js';
import { ORDER_STATUSES, EXIT_STATUSES, statusLabel } from '../store/orders.js';
import { formatOrderTotal, renderOrderDetails } from '../components/orderViews.js';
import { skeleton, spinner, whileBusy } from '../components/loaders.js';

const STAFF_TABS = [
  { id: 'orders', label: 'Orders' },
  { id: 'messages', label: 'Messages' }
];
const ADMIN_TABS = [
  { id: 'orders', label: 'Orders' },
  { id: 'products', label: 'Products' },
  { id: 'vouchers', label: 'Vouchers' },
  { id: 'delivery', label: 'Delivery' },
  { id: 'messages', label: 'Messages' },
  { id: 'users', label: 'Users' }
];

// Statuses staff can set directly, in any order (mirrors SETTABLE_STATUSES in the API)
const SETTABLE_STATUSES = ['confirmed', 'in_production', 'dispatched', 'delivered'];
const PRODUCT_PAGE_SIZE = 20;

export const adminState = {
  tab: 'orders',
  status: 'active',
  date: '',
  productPage: 1,
  productSearch: '',
  userSearch: '',
  loading: false,
  error: '',
  data: {}, // per tab, as returned by the API
  loaded: {} // tabs fetched at least once; until then the tab shows placeholders
};

export function isStaff() {
  return ['staff', 'admin'].includes(state.user?.role);
}

function isAdmin() {
  return state.user?.role === 'admin';
}

function tabs() {
  return isAdmin() ? ADMIN_TABS : STAFF_TABS;
}

// Fetch what the current tab shows
export async function loadAdminTab(rerender) {
  if (!isStaff()) return;
  const tab = adminState.tab;
  adminState.loading = true;
  adminState.error = '';
  rerender();
  try {
    if (tab === 'orders') {
      adminState.data.orders = (await api.get('/admin/orders' + query({ status: adminState.status, date: adminState.date }))).orders;
    } else if (tab === 'products') {
      const res = await api.get('/admin/products' + query({ q: adminState.productSearch, page: adminState.productPage, pageSize: PRODUCT_PAGE_SIZE }));
      adminState.data.products = res.products;
      adminState.data.productPaging = { page: res.page, pageCount: res.pageCount, total: res.total };
      adminState.productPage = res.page; // the API clamps an out-of-range page
    } else if (tab === 'vouchers') {
      adminState.data.vouchers = (await api.get('/admin/vouchers')).vouchers;
    } else if (tab === 'delivery') {
      adminState.data.delivery = await api.get('/admin/delivery');
    } else if (tab === 'messages') {
      const [outbox, enquiries] = await Promise.all([api.get('/admin/outbox'), api.get('/admin/enquiries')]);
      adminState.data.outbox = outbox.messages;
      adminState.data.enquiries = enquiries.enquiries;
    } else if (tab === 'users') {
      const [users, audit] = await Promise.all([api.get('/admin/users' + query({ q: adminState.userSearch })), api.get('/admin/audit')]);
      adminState.data.users = users.users;
      adminState.data.audit = audit.entries;
    }
    adminState.loaded[tab] = true;
  } catch (err) {
    adminState.error = err.message;
  } finally {
    adminState.loading = false;
    rerender();
  }
}

const th = 'px-3 py-2 text-left font-label-uppercase text-[10px] tracking-wider text-[#80756f]';
const td = 'px-3 py-3 align-top font-body-sm text-[13px] text-[#1b1c1a]';
const smallBtn = 'inline-flex items-center justify-center gap-1.5 rounded px-2.5 py-1.5 font-label-interactive text-[11px] uppercase tracking-wider disabled:cursor-wait disabled:opacity-60';
const field = 'rounded border border-[#d1c4bd] bg-white px-2.5 py-1.5 font-body-sm text-[13px] text-[#1b1c1a]';
const panel = 'rounded-lg border border-[#eae8e5] bg-white';

function formatTime(value) {
  if (!value) return '';
  const iso = value.includes('T') ? value : value.replace(' ', 'T') + 'Z';
  return new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function table(headers, rows, minWidth = 560) {
  return `
    <div class="overflow-x-auto ${panel}">
      <table class="w-full" style="min-width:${minWidth}px">
        <thead class="border-b border-[#eae8e5]"><tr>${headers.map(h => `<th class="${th}">${h}</th>`).join('')}</tr></thead>
        <tbody class="divide-y divide-[#eae8e5]">${rows.join('')}</tbody>
      </table>
    </div>
  `;
}

// --- Orders ---------------------------------------------------------------

function renderOrdersTab() {
  const orders = adminState.data.orders || [];
  const statusOptions = [['active', 'Active'], ['all', 'All'], ...ORDER_STATUSES.map(s => [s.id, s.label]), ...Object.entries(EXIT_STATUSES)];
  return `
    <div class="flex flex-wrap items-end gap-3">
      <label class="flex flex-col gap-1 font-body-sm text-[12px] text-[#4e4540]">Status
        <select id="admin-status-filter" class="${field}">
          ${statusOptions.map(([id, label]) => `<option value="${id}" ${adminState.status === id ? 'selected' : ''}>${label}</option>`).join('')}
        </select>
      </label>
      <label class="flex flex-col gap-1 font-body-sm text-[12px] text-[#4e4540]">Delivery date
        <input id="admin-date-filter" type="date" value="${adminState.date}" class="${field}"/>
      </label>
      ${adminState.date ? `<button id="admin-clear-date" class="${smallBtn} border border-[#d1c4bd] bg-white">Clear date</button>` : ''}
      <span class="ml-auto font-body-sm text-[12px] text-[#80756f]">${orders.length} order${orders.length === 1 ? '' : 's'}</span>
    </div>
    ${orders.length === 0 ? `<p class="${panel} p-6 text-center font-body-sm text-[13px] text-[#80756f]">No orders match these filters.</p>` : `
      <div class="flex flex-col gap-3">
        ${orders.map(order => {
          const settable = SETTABLE_STATUSES.includes(order.status);
          const cancellable = ['placed', 'confirmed'].includes(order.status);
          const codDue = order.method === 'COD' && order.paymentStatus === 'due_on_delivery' && order.status === 'delivered';
          return `
            <details class="${panel}">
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
                <div class="flex flex-wrap items-end gap-2">
                  ${settable || cancellable ? `
                    <label class="flex flex-col gap-1 font-body-sm text-[12px] text-[#4e4540]">Set status
                      <select data-admin-status-select="${order.number}" class="${field}" aria-label="New status for ${order.number}">
                        ${[...(settable ? SETTABLE_STATUSES : [order.status]), ...(cancellable ? ['cancelled'] : [])].map(id => `
                          <option value="${id}" ${id === order.status ? 'selected' : ''}>${statusLabel(id)}${id === order.status ? ' (current)' : ''}</option>
                        `).join('')}
                      </select>
                    </label>
                    <button data-admin-set-status="${order.number}" class="${smallBtn} bg-[#000000] text-white hover:bg-[#785748]" disabled>Update</button>
                  ` : ''}
                  ${codDue ? `<button data-admin-cod-paid="${order.number}" class="${smallBtn} bg-[#785748] text-white">Mark cash collected</button>` : ''}
                </div>
                <div class="font-body-sm text-[12px] text-[#4e4540]">${escapeHtml(order.email)} • ${escapeHtml(order.phone)}${order.instructions ? ` • “${escapeHtml(order.instructions)}”` : ''}</div>
                ${renderOrderDetails(order)}
                <ol class="flex flex-col gap-1 font-body-sm text-[11px] text-[#80756f]">
                  ${order.events.map(e => `<li>${formatTime(e.at)} — ${statusLabel(e.status)} by ${escapeHtml(e.actor)}${e.note ? ` (${escapeHtml(e.note)})` : ''}</li>`).join('')}
                </ol>
              </div>
            </details>
          `;
        }).join('')}
      </div>
    `}
  `;
}

// --- Products -------------------------------------------------------------

function renderProductsTab() {
  const products = adminState.data.products || [];
  const { page = 1, pageCount = 1, total = products.length } = adminState.data.productPaging || {};
  return `
    <details class="${panel} p-4">
      <summary class="cursor-pointer font-label-interactive text-[13px] font-semibold">Add a product</summary>
      <form id="admin-product-form" class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2" novalidate>
        <input name="name" class="${field}" placeholder="Name" required/>
        <input name="edition" class="${field}" placeholder="Edition (e.g. Spring Edition)"/>
        <select name="category" class="${field}"><option value="tins">Tins</option><option value="cakes">Cakes</option><option value="flights">Gift boxes & flights</option></select>
        <select name="portion" class="${field}"><option value="individual">Individual</option><option value="shareable" selected>Shareable</option><option value="ceremonial">Celebration</option></select>
        <input name="priceBdt" type="number" min="1" class="${field}" placeholder="Price ৳" required/>
        <input name="priceUsd" type="number" min="1" class="${field}" placeholder="Price $" required/>
        <input name="weight" class="${field}" placeholder="Weight (e.g. 500g)"/>
        <input name="image" class="${field}" placeholder="Image URL (https://…)" required/>
        <input name="flavorNotes" class="${field} md:col-span-2" placeholder="Flavor notes, comma separated"/>
        <textarea name="description" rows="2" class="${field} md:col-span-2" placeholder="Description"></textarea>
        <div class="flex flex-wrap gap-4 font-body-sm text-[12px] md:col-span-2">
          ${['decaf', 'gluten-friendly', 'alcohol-free'].map(d => `<label class="flex items-center gap-1.5"><input type="checkbox" name="dietary" value="${d}"/> ${d}</label>`).join('')}
        </div>
        <button type="submit" class="${smallBtn} justify-self-start bg-[#000000] text-white">Create product</button>
      </form>
    </details>
    <form id="admin-product-search" class="flex flex-wrap items-end gap-2" role="search">
      <label class="flex flex-col gap-1 font-body-sm text-[12px] text-[#4e4540]">Search products
        <input name="q" type="search" value="${escapeHtml(adminState.productSearch)}" class="${field} w-64" placeholder="Name, edition or description"/>
      </label>
      <button type="submit" class="${smallBtn} bg-[#000000] text-white">Search</button>
      ${adminState.productSearch ? `<button type="button" id="admin-clear-product-search" class="${smallBtn} border border-[#d1c4bd] bg-white">Clear</button>` : ''}
    </form>
    ${products.length === 0 ? `<p class="${panel} p-6 text-center font-body-sm text-[13px] text-[#80756f]">${adminState.productSearch ? `No products match “${escapeHtml(adminState.productSearch)}”.` : 'No products yet.'}</p>` : table(['Product', 'Price ৳', 'Price $', 'Featured', 'Active', ''], products.map(p => `
      <tr data-product-row="${escapeHtml(p.id)}">
        <td class="${td}">${escapeHtml(p.name)}<br/><span class="text-[11px] text-[#80756f]">${escapeHtml(p.category)} • ${escapeHtml(p.portion)}</span></td>
        <td class="${td}"><input data-field="priceBdt" type="number" min="1" value="${p.priceBdt}" class="${field} w-24" aria-label="Price in taka"/></td>
        <td class="${td}"><input data-field="priceUsd" type="number" min="1" value="${p.priceUsd}" class="${field} w-20" aria-label="Price in dollars"/></td>
        <td class="${td}"><input data-field="isFeatured" type="checkbox" ${p.isFeatured ? 'checked' : ''} aria-label="Featured"/></td>
        <td class="${td}"><input data-field="isActive" type="checkbox" ${p.isActive ? 'checked' : ''} aria-label="Active"/></td>
        <td class="${td}"><button data-save-product="${escapeHtml(p.id)}" class="${smallBtn} border border-[#d1c4bd]">Save</button></td>
      </tr>
    `), 720)}
    <div class="flex flex-wrap items-center justify-between gap-3">
      <span class="font-body-sm text-[12px] text-[#80756f]">${total} product${total === 1 ? '' : 's'} • Page ${page} of ${pageCount}</span>
      ${pageCount > 1 ? `
        <nav class="flex flex-wrap items-center gap-1" aria-label="Product pages">
          <button data-admin-product-page="${page - 1}" ${page === 1 ? 'disabled' : ''} class="${smallBtn} border border-[#d1c4bd] bg-white disabled:cursor-not-allowed disabled:opacity-40" aria-label="Previous page">Prev</button>
          ${Array.from({ length: pageCount }, (_, i) => i + 1).map(n => `
            <button data-admin-product-page="${n}" ${n === page ? 'aria-current="page"' : ''} class="${smallBtn} border ${n === page ? 'border-[#000000] bg-[#000000] text-white' : 'border-[#d1c4bd] bg-white'}" aria-label="Page ${n}">${n}</button>
          `).join('')}
          <button data-admin-product-page="${page + 1}" ${page === pageCount ? 'disabled' : ''} class="${smallBtn} border border-[#d1c4bd] bg-white disabled:cursor-not-allowed disabled:opacity-40" aria-label="Next page">Next</button>
        </nav>
      ` : ''}
    </div>
  `;
}

// --- Vouchers -------------------------------------------------------------

function renderVouchersTab() {
  const vouchers = adminState.data.vouchers || [];
  return `
    <form id="admin-voucher-form" class="${panel} grid grid-cols-2 gap-3 p-4 md:grid-cols-4" novalidate>
      <input name="code" class="${field} uppercase" placeholder="CODE" required/>
      <select name="type" class="${field}"><option value="percent">Percent off</option><option value="fixed">Fixed amount</option></select>
      <input name="percent" type="number" min="1" max="100" class="${field}" placeholder="% (percent)"/>
      <input name="amountBdt" type="number" min="1" class="${field}" placeholder="৳ off (fixed)"/>
      <input name="amountUsd" type="number" min="1" class="${field}" placeholder="$ off (fixed)"/>
      <input name="minSubtotalBdt" type="number" min="0" class="${field}" placeholder="Min. spend ৳"/>
      <input name="maxUses" type="number" min="1" class="${field}" placeholder="Max uses"/>
      <input name="endsAt" type="date" class="${field}" aria-label="Ends on"/>
      <button type="submit" class="${smallBtn} col-span-2 justify-self-start bg-[#000000] text-white md:col-span-4">Create voucher</button>
    </form>
    ${table(['Code', 'Discount', 'Min. spend', 'Used', 'Ends', 'Active'], vouchers.map(v => `
      <tr>
        <td class="${td} font-mono font-bold">${escapeHtml(v.code)}</td>
        <td class="${td}">${v.type === 'percent' ? `${v.percent}%` : `৳${v.amountBdt} / $${v.amountUsd}`}</td>
        <td class="${td}">${v.minSubtotalBdt ? `৳${v.minSubtotalBdt.toLocaleString()}` : '—'}</td>
        <td class="${td}">${v.usedCount}${v.maxUses ? ` / ${v.maxUses}` : ''}</td>
        <td class="${td}">${v.endsAt ? escapeHtml(v.endsAt.slice(0, 10)) : '—'}</td>
        <td class="${td}"><input type="checkbox" data-toggle-voucher="${escapeHtml(v.code)}" ${v.isActive ? 'checked' : ''} aria-label="Active"/></td>
      </tr>
    `))}
  `;
}

// --- Delivery -------------------------------------------------------------

function renderDeliveryTab() {
  const d = adminState.data.delivery;
  if (!d) return '';
  const windowName = id => d.windows.find(w => w.id === id)?.label || 'Whole day';
  return `
    <h3 class="font-display-hero text-[18px]">Zone fees</h3>
    ${table(['Zone', 'Fee ৳', 'Fee $', ''], d.zones.map(z => `
      <tr>
        <td class="${td}">${escapeHtml(z.name)}<br/><span class="text-[11px] text-[#80756f]">${escapeHtml(z.service)}</span></td>
        <td class="${td}"><input id="zone-bdt-${z.id}" type="number" min="0" value="${z.feeBdt}" class="${field} w-24" aria-label="Fee in taka"/></td>
        <td class="${td}"><input id="zone-usd-${z.id}" type="number" min="0" value="${z.feeUsd}" class="${field} w-20" aria-label="Fee in dollars"/></td>
        <td class="${td}"><button data-save-zone="${z.id}" class="${smallBtn} border border-[#d1c4bd]">Save</button></td>
      </tr>
    `))}

    <h3 class="font-display-hero text-[18px]">Orders per time window</h3>
    ${table(['Window', 'Daily capacity', ''], d.windows.map(w => `
      <tr>
        <td class="${td}">${escapeHtml(w.label)}</td>
        <td class="${td}"><input id="window-cap-${w.id}" type="number" min="0" value="${w.capacity}" class="${field} w-24" aria-label="Daily capacity"/></td>
        <td class="${td}"><button data-save-window="${w.id}" class="${smallBtn} border border-[#d1c4bd]">Save</button></td>
      </tr>
    `))}

    <h3 class="font-display-hero text-[18px]">Closures and special capacity</h3>
    <form id="admin-override-form" class="${panel} flex flex-wrap items-end gap-3 p-4" novalidate>
      <label class="flex flex-col gap-1 font-body-sm text-[12px]">Date<input name="date" type="date" required class="${field}"/></label>
      <label class="flex flex-col gap-1 font-body-sm text-[12px]">Window
        <select name="windowId" class="${field}"><option value="">Whole day</option>${d.windows.map(w => `<option value="${w.id}">${escapeHtml(w.label)}</option>`).join('')}</select>
      </label>
      <label class="flex flex-col gap-1 font-body-sm text-[12px]">Capacity<input name="capacity" type="number" min="0" class="${field} w-24" placeholder="—"/></label>
      <label class="flex items-center gap-1.5 font-body-sm text-[12px]"><input name="blocked" type="checkbox"/> Closed</label>
      <button type="submit" class="${smallBtn} bg-[#000000] text-white">Save</button>
    </form>
    ${d.overrides.length ? table(['Date', 'Window', 'Rule', ''], d.overrides.map(o => `
      <tr>
        <td class="${td}">${escapeHtml(o.date)}</td>
        <td class="${td}">${escapeHtml(windowName(o.windowId))}</td>
        <td class="${td}">${o.blocked ? 'Closed' : `Capacity ${o.capacity}`}</td>
        <td class="${td}"><button data-remove-override="${o.id}" class="${smallBtn} border border-[#d1c4bd]">Remove</button></td>
      </tr>
    `)) : ''}

    <h3 class="font-display-hero text-[18px]">Free delivery</h3>
    <form id="admin-threshold-form" class="${panel} flex flex-wrap items-end gap-3 p-4" novalidate>
      <label class="flex flex-col gap-1 font-body-sm text-[12px]">From ৳<input name="bdt" type="number" min="0" value="${d.freeDeliveryThresholdBdt}" class="${field} w-28"/></label>
      <label class="flex flex-col gap-1 font-body-sm text-[12px]">From $<input name="usd" type="number" min="0" value="${d.freeDeliveryThresholdUsd}" class="${field} w-24"/></label>
      <button type="submit" class="${smallBtn} bg-[#000000] text-white">Save</button>
    </form>
  `;
}

// --- Messages and users ---------------------------------------------------

function renderMessagesTab() {
  const outbox = adminState.data.outbox || [];
  const enquiries = adminState.data.enquiries || [];
  return `
    <h3 class="font-display-hero text-[18px]">Enquiries</h3>
    ${enquiries.length ? enquiries.map(e => `
      <article class="${panel} flex flex-col gap-1 p-4 font-body-sm text-[13px]">
        <div class="flex flex-wrap justify-between gap-2"><span class="font-semibold">${escapeHtml(e.topic)}</span><span class="text-[11px] text-[#80756f]">${formatTime(e.created_at)}</span></div>
        <span class="text-[12px] text-[#4e4540]">${escapeHtml(e.name)} &lt;${escapeHtml(e.email)}&gt;</span>
        <p class="whitespace-pre-line">${escapeHtml(e.message)}</p>
      </article>
    `).join('') : `<p class="font-body-sm text-[13px] text-[#80756f]">No enquiries yet.</p>`}

    <h3 class="font-display-hero text-[18px]">Outbox <span class="font-body-sm text-[12px] text-[#80756f]">(simulated email and SMS; nothing is really sent)</span></h3>
    ${outbox.length ? outbox.map(m => `
      <article class="${panel} flex flex-col gap-1 p-4 font-body-sm text-[13px]">
        <div class="flex flex-wrap justify-between gap-2">
          <span><span class="rounded bg-[#f0edea] px-1.5 py-0.5 text-[10px] uppercase">${m.channel}</span> ${escapeHtml(m.recipient)}</span>
          <span class="text-[11px] text-[#80756f]">${formatTime(m.created_at)}</span>
        </div>
        ${m.subject ? `<span class="font-semibold">${escapeHtml(m.subject)}</span>` : ''}
        <p class="whitespace-pre-line break-words text-[#4e4540]">${escapeHtml(m.body)}</p>
      </article>
    `).join('') : `<p class="font-body-sm text-[13px] text-[#80756f]">Nothing sent yet.</p>`}
  `;
}

function renderUsersTab() {
  const users = adminState.data.users || [];
  const audit = adminState.data.audit || [];
  return `
    <form id="admin-user-search" class="flex flex-wrap items-end gap-2" role="search">
      <label class="flex flex-col gap-1 font-body-sm text-[12px] text-[#4e4540]">Search users
        <input name="q" type="search" value="${escapeHtml(adminState.userSearch)}" class="${field} w-64" placeholder="Name or email"/>
      </label>
      <button type="submit" class="${smallBtn} bg-[#000000] text-white">Search</button>
      ${adminState.userSearch ? `<button type="button" id="admin-clear-user-search" class="${smallBtn} border border-[#d1c4bd] bg-white">Clear</button>` : ''}
      <span class="ml-auto font-body-sm text-[12px] text-[#80756f]">${users.length} user${users.length === 1 ? '' : 's'}</span>
    </form>
    ${users.length === 0 ? `<p class="${panel} p-6 text-center font-body-sm text-[13px] text-[#80756f]">No users match “${escapeHtml(adminState.userSearch)}”.</p>` : table(['Name', 'Email', 'Role'], users.map(u => `
      <tr>
        <td class="${td}">${escapeHtml(u.name)}</td>
        <td class="${td}">${escapeHtml(u.email)}</td>
        <td class="${td}">
          ${u.id === state.user.id ? escapeHtml(u.role) : `
            <select data-user-role="${u.id}" class="${field}" aria-label="Role for ${escapeHtml(u.email)}">
              ${['customer', 'staff', 'admin'].map(r => `<option value="${r}" ${u.role === r ? 'selected' : ''}>${r}</option>`).join('')}
            </select>
          `}
        </td>
      </tr>
    `))}
    <h3 class="font-display-hero text-[18px]">Audit log</h3>
    ${audit.length ? table(['When', 'Who', 'Action', 'Detail'], audit.map(a => `
      <tr>
        <td class="${td}">${formatTime(a.created_at)}</td>
        <td class="${td}">${escapeHtml(a.email || '—')}</td>
        <td class="${td} font-mono text-[12px]">${escapeHtml(a.action)}</td>
        <td class="${td}">${escapeHtml(a.detail)}</td>
      </tr>
    `)) : `<p class="font-body-sm text-[13px] text-[#80756f]">No admin changes yet.</p>`}
  `;
}

// --- Loading placeholders ---------------------------------------------------

// Stand-in rows shown the first time a tab loads
function renderTabSkeleton() {
  return `
    <div class="flex flex-wrap items-end gap-3">${skeleton('h-9 w-36')}${skeleton('h-9 w-36')}</div>
    <div class="flex flex-col gap-3">
      ${[0, 1, 2, 3].map(() => `
        <div class="${panel} grid grid-cols-2 gap-3 p-4 md:grid-cols-[1fr_1.2fr_1fr_auto] md:items-center">
          <span class="flex flex-col gap-2">${skeleton('h-4 w-24')}${skeleton('h-3 w-32')}</span>
          <span class="flex flex-col gap-2">${skeleton('h-3 w-40')}${skeleton('h-3 w-28')}</span>
          <span class="flex flex-col gap-2">${skeleton('h-4 w-20')}${skeleton('h-3 w-24')}</span>
          ${skeleton('h-6 w-20 rounded-full')}
        </div>
      `).join('')}
    </div>
  `;
}

// The whole console while the session check is still running
function renderConsoleSkeleton() {
  return `
    <div class="w-full px-4 md:px-8 lg:px-16 py-10 md:py-14" role="status">
      <span class="sr-only">Loading the atelier console</span>
      <div class="flex flex-col gap-6">
        <div class="flex flex-col gap-2">${skeleton('h-3 w-28')}${skeleton('h-9 w-40')}</div>
        ${skeleton('h-11 w-full rounded-lg')}
        <div class="flex flex-col gap-4">${renderTabSkeleton()}</div>
      </div>
    </div>
  `;
}

export function renderAdminView() {
  if (state.sessionLoading) return renderConsoleSkeleton();
  if (!isStaff()) {
    return `
      <div class="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
        <span class="material-symbols-outlined text-[40px] text-[#785748]">lock</span>
        <h1 class="font-display-hero text-[28px]">Staff only</h1>
        <p class="font-body-md text-[14px] text-[#4e4540]">Sign in with a staff or admin account to open the console.</p>
        <button data-nav="account" class="rounded bg-[#000000] px-6 py-3 font-label-interactive text-[13px] uppercase tracking-wider text-white">Go to sign in</button>
      </div>
    `;
  }
  if (!tabs().some(t => t.id === adminState.tab)) adminState.tab = 'orders';

  // First visit to a tab shows placeholders; a reload keeps the old data, dimmed, until the new data lands
  const firstLoad = !adminState.loaded[adminState.tab] && !adminState.error;
  const body = firstLoad ? renderTabSkeleton() : {
    orders: renderOrdersTab,
    products: renderProductsTab,
    vouchers: renderVouchersTab,
    delivery: renderDeliveryTab,
    messages: renderMessagesTab,
    users: renderUsersTab
  }[adminState.tab]();

  return `
    <div class="w-full px-4 md:px-8 lg:px-16 py-10 md:py-14">
      <div class="flex flex-col gap-6">
        <div class="flex items-end justify-between gap-3">
          <div class="flex flex-col gap-1">
            <span class="font-label-uppercase text-[11px] tracking-widest uppercase text-[#785748] font-bold">Atelier Console</span>
            <h1 class="font-display-hero text-[30px] md:text-[40px] text-[#1b1c1a] leading-tight">${isAdmin() ? 'Admin' : 'Staff'}</h1>
          </div>
          <button id="admin-refresh" class="${smallBtn} border border-[#d1c4bd] bg-white" ${adminState.loading ? 'disabled aria-busy="true"' : ''}>${adminState.loading ? `${spinner(12)}<span>Loading…</span>` : 'Refresh'}</button>
        </div>
        <div class="flex gap-1 overflow-x-auto rounded-lg bg-[#eae8e5] p-1" role="tablist">
          ${tabs().map(tab => `
            <button data-admin-tab="${tab.id}" role="tab" aria-selected="${adminState.tab === tab.id}" class="flex-1 whitespace-nowrap rounded-md px-4 py-2 font-label-interactive text-[13px] ${adminState.tab === tab.id ? 'bg-white font-semibold text-[#1b1c1a] shadow-xs' : 'text-[#4e4540] hover:text-[#1b1c1a]'}">${tab.label}</button>
          `).join('')}
        </div>
        ${adminState.error ? `<p class="rounded-lg bg-[#ffdad6] p-4 font-body-sm text-[13px] text-[#93000a]" role="alert">${escapeHtml(adminState.error)}</p>` : ''}
        <div class="flex flex-col gap-4 transition-opacity ${adminState.loading && !firstLoad ? 'pointer-events-none opacity-50' : ''}" aria-busy="${adminState.loading}" ${firstLoad ? 'role="status"' : ''}>
          ${firstLoad ? '<span class="sr-only">Loading</span>' : ''}${body}
        </div>
      </div>
    </div>
  `;
}

// --- Event wiring ----------------------------------------------------------

// Run an admin write with its control busy, toast the result, reload the tab
async function act(trigger, busyLabel, request, message, rerender) {
  try {
    await whileBusy(trigger, busyLabel, request);
    showToast(message);
  } catch (err) {
    showToast(err.message);
  }
  await loadAdminTab(rerender);
}

const numberOrNull = value => (value === '' || value == null ? null : Number(value));
const submitButton = e => e.currentTarget.querySelector('[type="submit"]');

export function bindAdminHandlers(rerender) {
  if (state.activePage !== 'admin' || !isStaff()) return;
  const on = (selector, event, handler) => document.querySelectorAll(selector).forEach(el => el.addEventListener(event, handler));

  on('[data-admin-tab]', 'click', (e) => {
    adminState.tab = e.currentTarget.getAttribute('data-admin-tab');
    loadAdminTab(rerender);
  });
  on('#admin-refresh', 'click', () => loadAdminTab(rerender));
  on('#admin-status-filter', 'change', (e) => {
    adminState.status = e.target.value;
    loadAdminTab(rerender);
  });
  on('#admin-date-filter', 'change', (e) => {
    adminState.date = e.target.value;
    loadAdminTab(rerender);
  });
  on('#admin-clear-date', 'click', () => {
    adminState.date = '';
    loadAdminTab(rerender);
  });

  // Orders
  // Status dropdown: Update lights up once a different status is picked
  on('[data-admin-status-select]', 'change', (e) => {
    const select = e.currentTarget;
    const button = document.querySelector(`[data-admin-set-status="${CSS.escape(select.dataset.adminStatusSelect)}"]`);
    if (button) button.disabled = select.value === select.querySelector('option[selected]')?.value;
  });
  on('[data-admin-set-status]', 'click', (e) => {
    const btn = e.currentTarget;
    const number = btn.dataset.adminSetStatus;
    const status = document.querySelector(`[data-admin-status-select="${CSS.escape(number)}"]`).value;
    // Cancelling releases the slot and refunds, so it keeps its own endpoint
    const request = status === 'cancelled'
      ? api.post(`/admin/orders/${number}/cancel`)
      : api.post(`/admin/orders/${number}/status`, { status });
    act(btn, 'Updating…', request, status === 'cancelled' ? `Order ${number} cancelled` : `Order ${number} set to ${statusLabel(status)}`, rerender);
  });
  on('[data-admin-cod-paid]', 'click', (e) => {
    act(e.currentTarget, 'Saving…', api.post(`/admin/orders/${e.currentTarget.dataset.adminCodPaid}/cod-paid`), 'Cash payment recorded', rerender);
  });

  // Products
  on('#admin-product-search', 'submit', (e) => {
    e.preventDefault();
    adminState.productSearch = String(new FormData(e.currentTarget).get('q')).trim();
    adminState.productPage = 1;
    loadAdminTab(rerender);
  });
  on('#admin-clear-product-search', 'click', () => {
    adminState.productSearch = '';
    adminState.productPage = 1;
    loadAdminTab(rerender);
  });
  on('[data-admin-product-page]', 'click', (e) => {
    adminState.productPage = Number(e.currentTarget.dataset.adminProductPage);
    loadAdminTab(rerender);
  });
  on('[data-save-product]', 'click', (e) => {
    const id = e.currentTarget.dataset.saveProduct;
    const row = document.querySelector(`[data-product-row="${CSS.escape(id)}"]`);
    const value = name => row.querySelector(`[data-field="${name}"]`);
    act(e.currentTarget, 'Saving…', api.patch(`/admin/products/${encodeURIComponent(id)}`, {
      priceBdt: Number(value('priceBdt').value),
      priceUsd: Number(value('priceUsd').value),
      isFeatured: value('isFeatured').checked,
      isActive: value('isActive').checked
    }), 'Product saved', rerender);
  });
  on('#admin-product-form', 'submit', (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    act(submitButton(e), 'Creating…', api.post('/admin/products', {
      name: form.get('name'),
      edition: form.get('edition'),
      category: form.get('category'),
      portion: form.get('portion'),
      priceBdt: Number(form.get('priceBdt')),
      priceUsd: Number(form.get('priceUsd')),
      weight: form.get('weight'),
      image: form.get('image'),
      description: form.get('description'),
      flavorNotes: String(form.get('flavorNotes')).split(',').map(s => s.trim()).filter(Boolean),
      dietary: form.getAll('dietary')
    }), 'Product created', rerender);
  });

  // Vouchers
  on('#admin-voucher-form', 'submit', (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const type = form.get('type');
    act(submitButton(e), 'Creating…', api.post('/admin/vouchers', {
      code: form.get('code'),
      type,
      percent: type === 'percent' ? numberOrNull(form.get('percent')) : null,
      amountBdt: type === 'fixed' ? numberOrNull(form.get('amountBdt')) : null,
      amountUsd: type === 'fixed' ? numberOrNull(form.get('amountUsd')) : null,
      minSubtotalBdt: numberOrNull(form.get('minSubtotalBdt')),
      maxUses: numberOrNull(form.get('maxUses')),
      endsAt: form.get('endsAt') || null
    }), 'Voucher created', rerender);
  });
  on('[data-toggle-voucher]', 'change', (e) => {
    const code = e.currentTarget.dataset.toggleVoucher;
    act(e.currentTarget, '', api.patch(`/admin/vouchers/${encodeURIComponent(code)}`, { isActive: e.currentTarget.checked }), `Voucher ${code} updated`, rerender);
  });

  // Delivery
  on('[data-save-zone]', 'click', (e) => {
    const id = e.currentTarget.dataset.saveZone;
    act(e.currentTarget, 'Saving…', api.patch(`/admin/zones/${id}`, {
      feeBdt: Number(document.getElementById(`zone-bdt-${id}`).value),
      feeUsd: Number(document.getElementById(`zone-usd-${id}`).value)
    }), 'Zone fee saved', rerender);
  });
  on('[data-save-window]', 'click', (e) => {
    const id = e.currentTarget.dataset.saveWindow;
    act(e.currentTarget, 'Saving…', api.patch(`/admin/windows/${id}`, { capacity: Number(document.getElementById(`window-cap-${id}`).value) }),
      'Capacity saved', rerender);
  });
  on('#admin-override-form', 'submit', (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    act(submitButton(e), 'Saving…', api.put('/admin/slots', {
      date: form.get('date'),
      windowId: form.get('windowId') || null,
      capacity: numberOrNull(form.get('capacity')),
      blocked: form.get('blocked') === 'on'
    }), 'Delivery rule saved', rerender);
  });
  on('[data-remove-override]', 'click', (e) => {
    act(e.currentTarget, 'Removing…', api.delete(`/admin/slots/${e.currentTarget.dataset.removeOverride}`), 'Rule removed', rerender);
  });
  on('#admin-threshold-form', 'submit', (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    act(submitButton(e), 'Saving…', api.patch('/admin/settings', {
      freeDeliveryThresholdBdt: Number(form.get('bdt')),
      freeDeliveryThresholdUsd: Number(form.get('usd'))
    }), 'Free delivery threshold saved', rerender);
  });

  // Users
  on('#admin-user-search', 'submit', (e) => {
    e.preventDefault();
    adminState.userSearch = String(new FormData(e.currentTarget).get('q')).trim();
    loadAdminTab(rerender);
  });
  on('#admin-clear-user-search', 'click', () => {
    adminState.userSearch = '';
    loadAdminTab(rerender);
  });
  on('[data-user-role]', 'change', (e) => {
    act(e.currentTarget, '', api.patch(`/admin/users/${e.currentTarget.dataset.userRole}`, { role: e.currentTarget.value }), 'Role updated', rerender);
  });
}

import { escapeHtml } from '../utils.js';
import { findOrder } from '../store/orders.js';
import { renderOrderTimeline, renderOrderDetails } from '../components/orderViews.js';

// Last lookup: form values plus the order found (or a not-found flag)
export let trackLookup = { number: '', email: '', order: null, notFound: false };

export function setTrackLookup(number, email) {
  const order = findOrder(number, email);
  trackLookup = { number, email, order, notFound: !order };
}

export function prefillTrackLookup(number, email) {
  trackLookup = { number, email, order: findOrder(number, email), notFound: false };
}

export function renderTrackView() {
  const { number, email, order, notFound } = trackLookup;
  const inputClass = 'bg-white border border-[#d1c4bd] px-4 py-2.5 rounded text-[#1b1c1a] outline-none font-body-md text-[14px] focus:border-[#1b1c1a]';

  return `
    <div class="w-full px-4 md:px-8 lg:px-16 py-10 md:py-16">
      <div class="mx-auto flex max-w-3xl flex-col gap-8">
        <div class="flex flex-col gap-1">
          <span class="font-label-uppercase text-[11px] tracking-widest uppercase text-[#785748] font-bold">Order Tracking</span>
          <h1 class="font-display-hero text-[30px] md:text-[44px] text-[#1b1c1a] leading-tight">Track your reservation</h1>
          <p class="font-body-md text-[15px] text-[#4e4540]">Enter your reservation number and the email you used at checkout.</p>
        </div>

        <form id="track-form" class="grid grid-cols-1 gap-4 rounded-xl border border-[#eae8e5] bg-[#f6f3f0] p-6 md:grid-cols-[1fr_1fr_auto] md:items-start" novalidate>
          <div class="flex flex-col gap-1.5">
            <label for="track-number" class="font-label-interactive text-[13px] text-[#4e4540]">Reservation number</label>
            <input id="track-number" class="${inputClass} uppercase" value="${escapeHtml(number)}" placeholder="ESH-123456" required pattern="[Ee][Ss][Hh]-[0-9]{6}" data-pattern-message="Use the format ESH-123456." autocomplete="off"/>
            <p id="track-number-error" class="field-error hidden font-body-sm text-[12px]" role="alert"></p>
          </div>
          <div class="flex flex-col gap-1.5">
            <label for="track-email" class="font-label-interactive text-[13px] text-[#4e4540]">Email address</label>
            <input id="track-email" type="email" class="${inputClass}" value="${escapeHtml(email)}" placeholder="you@example.com" required autocomplete="email"/>
            <p id="track-email-error" class="field-error hidden font-body-sm text-[12px]" role="alert"></p>
          </div>
          <button type="submit" class="md:mt-[26px] rounded bg-[#000000] px-6 py-3 font-label-interactive text-[13px] uppercase tracking-wider text-white hover:bg-[#785748]">Track</button>
        </form>

        ${notFound ? `
          <div class="rounded-xl border border-[#eae8e5] bg-white p-5 font-body-md text-[14px] text-[#4e4540]" role="status">
            We couldn't find an order with that number and email. Check both and try again.
          </div>
        ` : ''}

        ${order ? `
          <div class="flex flex-col gap-4 rounded-xl border border-[#d1c4bd] bg-white p-6">
            <div class="flex items-center justify-between">
              <h2 class="font-display-hero text-[20px]">Order <span class="font-mono">${order.number}</span></h2>
              <span class="font-body-sm text-[12px] text-[#80756f]">Delivery ${escapeHtml(order.date)}</span>
            </div>
            ${renderOrderTimeline(order)}
            ${renderOrderDetails(order)}
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

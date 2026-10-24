import { state, getCartTotals, setCartZone } from '../state.js';
import { renderCustomSelect } from '../components/customSelect.js';
import { renderBoxDetails, escapeHtml, ribbonName } from '../utils.js';
import { BD_PHONE_PATTERN } from '../data/delivery.js';
import { delivery, findZone } from '../store/delivery.js';

const zoneOptions = () => delivery.zones.map(z => ({
  value: z.id,
  label: z.name,
  subtext: `${z.service} • ৳${z.feeBdt} / $${z.feeUsd.toFixed(2)}`
}));

// Windows for the chosen date, with full or closed ones greyed out
const timeOptions = () => {
  const slots = delivery.slots[checkoutFormData.deliveryDate];
  if (!slots) return delivery.windows.map(w => ({ value: w.id, label: w.label, subtext: w.subtext }));
  return slots.map(s => ({
    value: s.id,
    label: s.label,
    subtext: s.available ? s.subtext : s.reason,
    disabled: !s.available
  }));
};

export let checkoutFormData = {
  email: '',
  phone: '',
  recipientName: '',
  zone: '',
  address: '',
  instructions: '',
  deliveryDate: '',
  timeWindow: '',
  paymentMethod: 'bKash'
};

export function setCheckoutField(field, value) {
  checkoutFormData[field] = value;
}

// Fill still-empty fields from the signed-in customer's saved details (FR-CHK-07)
function prefillFromUser() {
  const user = state.user;
  if (!user) return;
  const address = user.address || {};
  const fill = (field, value) => {
    if (!checkoutFormData[field] && value) checkoutFormData[field] = value;
  };
  fill('email', user.email);
  fill('phone', user.phone);
  fill('recipientName', address.recipientName || user.name);
  fill('address', address.street);
  fill('instructions', address.instructions);
  if (!checkoutFormData.prefilled) {
    if (address.zoneId && findZone(address.zoneId)) {
      checkoutFormData.zone = address.zoneId;
      setCartZone(address.zoneId);
    }
    if (address.windowId) checkoutFormData.timeWindow = address.windowId;
    checkoutFormData.prefilled = true;
  }
}

export function renderCheckoutView() {
  if (!delivery.dates) {
    return `<div class="flex min-h-[50vh] items-center justify-center font-body-md text-[14px] text-[#4e4540]" role="status">Loading delivery options…</div>`;
  }
  prefillFromUser();
  if (!checkoutFormData.zone) checkoutFormData.zone = delivery.zones[0]?.id || '';
  if (!checkoutFormData.timeWindow) checkoutFormData.timeWindow = delivery.windows[0]?.id || '';
  const totals = getCartTotals();
  const isBdt = state.currency === 'BDT';
  const dates = delivery.dates;

  const subtotalStr = isBdt ? `৳${totals.subtotalBdt.toLocaleString()}` : `$${totals.subtotalUsd.toFixed(2)}`;
  const shippingStr = totals.isFreeDelivery ? 'Free' : (isBdt ? `৳${totals.shippingBdt}` : `$${totals.shippingUsd.toFixed(2)}`);
  const discountStr = totals.discountBdt > 0 ? (isBdt ? `-৳${totals.discountBdt.toLocaleString()}` : `-$${totals.discountUsd.toFixed(2)}`) : '0';
  const totalStr = isBdt ? `৳${totals.totalBdt.toLocaleString()}` : `$${totals.totalUsd.toFixed(2)}`;

  return `
    <div class="flex flex-col w-full">
      
      <!-- Checkout Top Security Banner -->
      <div class="w-full bg-[#eae8e5] py-2.5 px-4 md:px-8 lg:px-16 flex items-center justify-between text-[#4e4540] font-label-uppercase text-[11px] tracking-wider border-b border-[#d1c4bd]/40">
        <div class="flex items-center gap-2">
          <span class="material-symbols-outlined text-[#785748] text-[16px]">lock</span>
          <span>256-Bit SSL Secured Chilled Chain Checkout</span>
        </div>
        <div class="hidden md:flex items-center gap-4 text-[#80756f]">
          <span>Milano Atelier</span>
          <span>•</span>
          <span>Cold Courier Guaranteed</span>
        </div>
      </div>

      <!-- Main Checkout Container -->
      <div class="w-full px-4 md:px-8 lg:px-16 py-10 md:py-16">
        
        <!-- Breadcrumb / Header Title -->
        <div class="mb-8">
          <span class="font-label-uppercase text-[11px] tracking-widest uppercase text-[#785748] font-bold">Finalize Your Reserve</span>
          <h1 class="font-display-hero text-[30px] md:text-[44px] text-[#1b1c1a] mt-1 leading-tight">Secure Dispatch Checkout</h1>
        </div>

        <!-- 2-Column Editorial Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          <!-- Left Column: Forms & Details (7 Columns) -->
          <div class="lg:col-span-7 flex flex-col gap-6">
            
            <!-- 1. Contact Information -->
            <div class="bg-[#f6f3f0] p-6 md:p-8 rounded-xl flex flex-col gap-5 shadow-xs border border-[#eae8e5]">
              <div class="flex items-center justify-between">
                <h2 class="font-display-hero text-[20px] md:text-[22px] text-[#1b1c1a]">1. Contact Information</h2>
                <span class="font-body-sm text-[12px] text-[#80756f]">For cold-chain tracking SMS &amp; email</span>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="flex flex-col gap-1.5">
                  <label for="checkout-email" class="font-label-interactive text-[13px] text-[#4e4540]">Email Address</label>
                  <input id="checkout-email" value="${escapeHtml(checkoutFormData.email)}" required autocomplete="email" class="bg-white border border-[#d1c4bd] focus:border-[#1b1c1a] px-4 py-2.5 rounded text-[#1b1c1a] outline-none font-body-md text-[14px]" placeholder="you@example.com" type="email"/>
                  <p id="checkout-email-error" class="field-error hidden font-body-sm text-[12px]" role="alert"></p>
                </div>
                <div class="flex flex-col gap-1.5">
                  <label for="checkout-phone" class="font-label-interactive text-[13px] text-[#4e4540]">Phone Number</label>
                  <input id="checkout-phone" value="${escapeHtml(checkoutFormData.phone)}" required autocomplete="tel" inputmode="tel" pattern="${BD_PHONE_PATTERN}" data-pattern-message="Enter a Bangladeshi mobile number, e.g. 01712345678." class="bg-white border border-[#d1c4bd] focus:border-[#1b1c1a] px-4 py-2.5 rounded text-[#1b1c1a] outline-none font-body-md text-[14px]" placeholder="01712345678" type="tel"/>
                  <p id="checkout-phone-error" class="field-error hidden font-body-sm text-[12px]" role="alert"></p>
                </div>
              </div>
            </div>

            <!-- 2. Delivery Details -->
            <div class="bg-[#f6f3f0] p-6 md:p-8 rounded-xl flex flex-col gap-5 shadow-xs border border-[#eae8e5]">
              <div class="flex items-center justify-between">
                <h2 class="font-display-hero text-[20px] md:text-[22px] text-[#1b1c1a]">2. Delivery Details</h2>
                <span class="font-body-sm text-[12px] text-[#785748] font-semibold">Maintained at 4°C Constant</span>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="flex flex-col gap-1.5">
                  <label for="checkout-name" class="font-label-interactive text-[13px] text-[#4e4540]">Recipient Full Name</label>
                  <input id="checkout-name" value="${escapeHtml(checkoutFormData.recipientName)}" required minlength="2" autocomplete="name" class="bg-white border border-[#d1c4bd] focus:border-[#1b1c1a] px-4 py-2.5 rounded text-[#1b1c1a] outline-none font-body-md text-[14px]" placeholder="Full name" type="text"/>
                  <p id="checkout-name-error" class="field-error hidden font-body-sm text-[12px]" role="alert"></p>
                </div>
                <div class="flex flex-col gap-1.5">
                  <label class="font-label-interactive text-[13px] text-[#4e4540]">Delivery Zone</label>
                  ${renderCustomSelect({
                    id: 'checkout-zone',
                    selectedValue: checkoutFormData.zone,
                    options: zoneOptions()
                  })}
                </div>
              </div>
              <div class="flex flex-col gap-1.5">
                <label for="checkout-address" class="font-label-interactive text-[13px] text-[#4e4540]">Street Address &amp; Apt/Suite</label>
                <input id="checkout-address" value="${escapeHtml(checkoutFormData.address)}" required minlength="5" autocomplete="street-address" class="bg-white border border-[#d1c4bd] focus:border-[#1b1c1a] px-4 py-2.5 rounded text-[#1b1c1a] outline-none font-body-md text-[14px] shadow-xs" placeholder="House 42, Road 11, Block D" type="text"/>
                <p id="checkout-address-error" class="field-error hidden font-body-sm text-[12px]" role="alert"></p>
              </div>
              <div class="flex flex-col gap-1.5">
                <label for="checkout-instructions" class="font-label-interactive text-[13px] text-[#4e4540]">Special Delivery Instructions (Optional)</label>
                <textarea id="checkout-instructions" class="bg-white border border-[#d1c4bd] focus:border-[#1b1c1a] px-4 py-2.5 rounded text-[#1b1c1a] outline-none font-body-md text-[14px] resize-none shadow-xs" rows="2" maxlength="300" placeholder="Ring doorbell twice, keep away from direct sunlight...">${escapeHtml(checkoutFormData.instructions)}</textarea>
              </div>
            </div>

            <!-- 3. Delivery Schedule -->
            <div class="bg-[#f6f3f0] p-6 md:p-8 rounded-xl flex flex-col gap-5 shadow-xs border border-[#eae8e5]">
              <div class="flex items-center justify-between">
                <h2 class="font-display-hero text-[20px] md:text-[22px] text-[#1b1c1a]">3. Delivery Schedule</h2>
                <span class="font-body-sm text-[12px] text-[#80756f]">Fresh Daily Morning Batch</span>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="flex flex-col gap-1.5">
                  <label for="checkout-date" class="font-label-interactive text-[13px] text-[#4e4540]">Preferred Date</label>
                  <input id="checkout-date" value="${escapeHtml(checkoutFormData.deliveryDate)}" required min="${dates.min}" max="${dates.max}" data-range-message="Choose a date between tomorrow and two weeks from today." class="bg-white border border-[#d1c4bd] focus:border-[#1b1c1a] px-4 py-2.5 rounded text-[#1b1c1a] outline-none font-body-md text-[14px] shadow-xs" type="date"/>
                  <p id="checkout-date-error" class="field-error hidden font-body-sm text-[12px]" role="alert"></p>
                </div>
                <div class="flex flex-col gap-1.5">
                  <label class="font-label-interactive text-[13px] text-[#4e4540]">Time Window</label>
                  ${renderCustomSelect({
                    id: 'checkout-timewindow',
                    selectedValue: checkoutFormData.timeWindow,
                    options: timeOptions()
                  })}
                </div>
              </div>
            </div>

            <!-- 4. Payment Method -->
            <div class="bg-[#f6f3f0] p-6 md:p-8 rounded-xl flex flex-col gap-5 shadow-xs border border-[#eae8e5]">
              <div class="flex items-center justify-between">
                <h2 class="font-display-hero text-[20px] md:text-[22px] text-[#1b1c1a]">4. Payment Method</h2>
                <span class="material-symbols-outlined text-[#785748]">verified_user</span>
              </div>
              
              <!-- Payment Tabs / Options -->
              <div class="grid grid-cols-2 gap-3">
                <label data-pay="bKash" class="cursor-pointer border ${checkoutFormData.paymentMethod === 'bKash' ? 'border-[#1b1c1a] bg-white ring-1 ring-[#1b1c1a]' : 'border-[#d1c4bd] bg-white/50'} p-4 rounded-lg flex flex-col items-center justify-center gap-1 transition-all">
                  <input type="radio" name="payment_method" value="bKash" ${checkoutFormData.paymentMethod === 'bKash' ? 'checked' : ''} class="accent-[#1b1c1a]"/>
                  <span class="font-label-interactive text-[14px] text-[#1b1c1a] font-semibold">bKash</span>
                  <span class="font-body-sm text-[11px] text-[#80756f]">Simulated wallet</span>
                </label>
                
                <label data-pay="COD" class="cursor-pointer border ${checkoutFormData.paymentMethod === 'COD' ? 'border-[#1b1c1a] bg-white ring-1 ring-[#1b1c1a]' : 'border-[#d1c4bd] bg-white/50'} p-4 rounded-lg flex flex-col items-center justify-center gap-1 transition-all">
                  <input type="radio" name="payment_method" value="COD" ${checkoutFormData.paymentMethod === 'COD' ? 'checked' : ''} class="accent-[#1b1c1a]"/>
                  <span class="font-label-interactive text-[14px] text-[#1b1c1a] font-semibold">COD</span>
                  <span class="font-body-sm text-[11px] text-[#80756f]">Cash on Delivery</span>
                </label>
              </div>

              <!-- Payment Method Specific Info -->
              ${checkoutFormData.paymentMethod === 'bKash' ? `
                <div class="bg-[#f3ded4]/40 border-l-3 border-[#785748] p-4 rounded-r text-[#4e4540] flex items-start gap-3 mt-1">
                  <span class="material-symbols-outlined text-[#785748] text-[20px]">info</span>
                  <div class="flex flex-col gap-1 font-body-sm text-[13px]">
                    <span class="font-bold text-[#1b1c1a]">bKash payment (simulated)</span>
                    <p>After 'Place Order' a bKash window asks for your wallet number, a verification code and your PIN. Complete it within 120 seconds to confirm your reservation. No real money is charged.</p>
                  </div>
                </div>
              ` : `
                <div class="bg-white p-4 rounded border border-[#d1c4bd] text-[#4e4540] font-body-sm text-[13px]">
                  Pay cash directly to our cold-chain courier upon inspection of chilled seal integrity.
                </div>
              `}

            </div>

          </div>

          <!-- Right Column: Order Summary Sidebar (5 Columns) -->
          <div class="lg:col-span-5 bg-[#eae8e5] p-6 md:p-8 rounded-xl flex flex-col gap-6 sticky top-28 shadow-sm border border-[#d1c4bd]/40">
            <div class="flex items-center justify-between border-b border-[#d1c4bd]/50 pb-3">
              <h2 class="font-display-hero text-[22px] text-[#1b1c1a]">Order Summary</h2>
              <span class="font-label-uppercase text-[11px] text-[#785748] tracking-widest font-bold">${totals.totalItemsCount} Items</span>
            </div>

            <!-- Items List -->
            <div class="flex flex-col gap-4 max-h-72 overflow-y-auto pr-1">
              ${state.cart.map(item => {
                const itemTotal = isBdt ? `৳${(item.priceBdt * item.quantity).toLocaleString()}` : `$${(item.priceUsd * item.quantity).toFixed(2)}`;
                return `
                  <div class="flex items-center gap-3">
                    <div class="w-16 h-20 bg-cover bg-center rounded flex-shrink-0 border border-[#d1c4bd]/60" style="background-image: url('${item.image}')"></div>
                    <div class="flex flex-col flex-grow">
                      <span class="font-display-hero text-[16px] text-[#1b1c1a] leading-tight">${item.name}</span>
                      <span class="font-body-sm text-[12px] text-[#80756f]">${item.subtitle}</span>
                      ${renderBoxDetails(item.boxConfig, true)}
                      <div class="flex items-center justify-between mt-1">
                        <span class="font-body-sm text-[13px] text-[#4e4540]">Qty: ${item.quantity}</span>
                        <span class="font-caption-price text-[14px] text-[#1b1c1a] font-bold">${itemTotal}</span>
                      </div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            ${state.giftNote ? `
              <div class="flex flex-col gap-1 rounded bg-white/70 p-3 font-body-sm text-[12px] text-[#4e4540]">
                <span class="font-label-uppercase text-[10px] tracking-widest text-[#785748] font-bold">Gift note • ${ribbonName(state.ribbonColor)} ribbon</span>
                <span class="italic">“${escapeHtml(state.giftNote)}”</span>
              </div>
            ` : ''}

            <!-- Coupon Code Area -->
            <div class="flex gap-2 pt-2 border-t border-[#d1c4bd]/50">
              <input id="checkout-voucher-input" class="bg-white border border-[#d1c4bd] focus:border-[#1b1c1a] px-3 py-2 rounded flex-grow text-[#1b1c1a] outline-none font-body-sm text-[13px] uppercase tracking-wider" placeholder="Atelier Voucher Code" type="text" value="${state.coupon.applied ? state.coupon.code : ''}"/>
              <button id="checkout-apply-voucher" class="bg-[#dcdad7] hover:bg-[#d1c4bd] text-[#1b1c1a] font-label-interactive text-[13px] px-4 py-2 rounded transition-colors" type="button">Apply</button>
            </div>

            <!-- Cost Breakdown -->
            <div class="flex flex-col gap-2 pt-2 border-t border-[#d1c4bd]/50 font-body-md text-[14px] text-[#4e4540]">
              <div class="flex justify-between">
                <span>Subtotal</span>
                <span class="text-[#1b1c1a] font-semibold">${subtotalStr}</span>
              </div>
              <div class="flex justify-between">
                <span>Chilled Cold-Chain Shipping</span>
                <span class="text-[#1b1c1a] font-semibold">${shippingStr}</span>
              </div>
              ${totals.discountBdt > 0 ? `
                <div class="flex justify-between text-[#785748] font-medium">
                  <span>Atelier Connoisseur Discount</span>
                  <span>${discountStr}</span>
                </div>
              ` : ''}
              <div class="flex justify-between pt-3 border-t border-[#d1c4bd]/50 font-display-hero text-[22px] text-[#1b1c1a]">
                <span>Final Total</span>
                <span class="text-[#785748] font-bold">${totalStr}</span>
              </div>
            </div>

            <!-- Place Order Button -->
            <button id="place-order-btn" class="w-full bg-[#000000] hover:bg-[#4A2E21] text-[#ffffff] font-label-interactive text-[13px] tracking-wider uppercase py-4 rounded transition-all flex items-center justify-center gap-2 shadow-lg cursor-pointer" type="button">
              <span class="material-symbols-outlined text-[18px]">ac_unit</span>
              <span>Place Order &amp; Dispatch Chilled</span>
            </button>

            <div class="text-center font-body-sm text-[11px] text-[#80756f]">
              <span>By placing your order, you agree to our pristine cold-chain delivery terms and freshness guarantee.</span>
            </div>

          </div>

        </div>
      </div>
    </div>
  `;
}

import { state, getCartTotals } from '../state.js';
import { renderBoxDetails, escapeHtml } from '../utils.js';

let giftAccordionOpen = true;

export function toggleGiftAccordion() {
  giftAccordionOpen = !giftAccordionOpen;
}

export function renderCartView() {
  const totals = getCartTotals();
  const isBdt = state.currency === 'BDT';

  if (state.cart.length === 0) {
    return `
      <div class="min-h-[calc(100vh-5rem)] flex items-center justify-center px-4 py-12 md:px-8">
        <div class="w-full max-w-xl flex flex-col items-center text-center gap-5">
          <span class="material-symbols-outlined text-5xl text-[#785748]">shopping_bag</span>
          <div class="flex flex-col gap-2">
            <span class="font-label-uppercase text-[11px] tracking-widest uppercase text-[#785748] font-semibold">Atelier Reservation</span>
            <h1 class="font-display-hero text-[30px] md:text-[40px] text-[#1b1c1a] leading-tight">Your Atelier Tray is empty</h1>
            <p class="font-body-md text-[15px] leading-relaxed text-[#4e4540]">Explore our seasonal batches and find something handcrafted for your next occasion.</p>
          </div>
          <button data-nav="menu" class="px-8 py-3.5 bg-[#000000] text-white rounded font-label-interactive text-xs uppercase tracking-wider hover:bg-[#785748] transition-colors" type="button">
            Explore the menu
          </button>
        </div>
      </div>
    `;
  }

  const subtotalStr = isBdt ? `৳${totals.subtotalBdt.toLocaleString()}` : `$${totals.subtotalUsd.toFixed(2)}`;
  const shippingStr = totals.isFreeDelivery ? 'Free' : (isBdt ? `৳${totals.shippingBdt}` : `$${totals.shippingUsd.toFixed(2)}`);
  const discountStr = totals.discountBdt > 0 ? (isBdt ? `-৳${totals.discountBdt.toLocaleString()}` : `-$${totals.discountUsd.toFixed(2)}`) : '৳0';
  const totalStr = isBdt ? `৳${totals.totalBdt.toLocaleString()}` : `$${totals.totalUsd.toFixed(2)}`;
  const thresholdStr = isBdt ? `৳${state.freeShippingThresholdBdt.toLocaleString()}` : `$${state.freeShippingThresholdUsd}`;

  return `
    <div class="flex flex-col w-full">
      <div class="w-full px-4 md:px-8 lg:px-16 py-10 md:py-16">
        
        <!-- Header Section -->
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 mb-8 border-b border-[#eae8e5]">
          <div class="flex flex-col gap-1">
            <span class="font-label-uppercase text-[11px] tracking-widest uppercase text-[#785748] font-semibold">Atelier Reservation</span>
            <h1 class="font-display-hero text-[30px] md:text-[44px] text-[#1b1c1a] leading-tight">Your Atelier Tray</h1>
          </div>
          <div class="flex items-center gap-2 text-[#4e4540] font-body-sm text-[13px]">
            <span class="material-symbols-outlined text-[18px] text-[#785748]">ac_unit</span>
            <span>Strictly temperature-controlled cold dispatch</span>
          </div>
        </div>

        <!-- Free Chilled Dispatch Progress Bar -->
        <div class="w-full bg-[#f6f3f0] p-5 md:p-6 rounded-xl mb-10 shadow-xs border border-[#eae8e5]">
          <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-2 mb-3">
            <div class="flex items-center gap-2.5">
              <span class="material-symbols-outlined text-[#785748] text-[22px]">local_shipping</span>
              <span class="font-display-hero text-[18px] md:text-[20px] text-[#1b1c1a]">
                ${totals.isFreeDelivery ? 'Complimentary chilled cold-chain dispatch unlocked!' : `You are ${isBdt ? `৳${totals.amountAwayBdt}` : `$${Math.max(0, state.freeShippingThresholdUsd - totals.subtotalUsd)}`} away from free chilled dispatch`}
              </span>
            </div>
            <span class="font-label-interactive text-[13px] text-[#785748] font-semibold">Complimentary at ${thresholdStr}</span>
          </div>
          <div class="w-full h-2.5 bg-[#eae8e5] rounded-full overflow-hidden relative">
            <div class="absolute top-0 left-0 h-full bg-[#000000] rounded-full transition-all duration-500" style="width: ${totals.progressPercent}%;"></div>
          </div>
          <div class="flex justify-between items-center mt-2 text-[#80756f] font-body-sm text-[12px]">
            <span>${subtotalStr} current tray value</span>
            <span>${thresholdStr} threshold</span>
          </div>
        </div>

        <!-- Main Cart Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          <!-- Left Column: Items & Gift Note (7 cols) -->
          <div class="lg:col-span-7 flex flex-col gap-8">
            
            ${state.cart.length === 0 ? `
              <div class="bg-[#f6f3f0] p-12 rounded-xl text-center flex flex-col items-center gap-4 border border-[#eae8e5]">
                <span class="material-symbols-outlined text-5xl text-[#80756f]">shopping_bag</span>
                <h3 class="font-display-hero text-[24px]">Your Atelier Tray is empty</h3>
                <p class="font-body-md text-[#4e4540]">Explore our limited seasonal batches and select your handcrafted reservation.</p>
                <button data-nav="menu" class="px-8 py-3.5 bg-[#000000] text-white rounded font-label-interactive text-xs uppercase tracking-wider hover:bg-[#785748] transition-colors">
                  Explore Atelier Menu
                </button>
              </div>
            ` : `
              <!-- Items List -->
              <div class="flex flex-col gap-4">
                ${state.cart.map(item => {
                  const itemPrice = isBdt ? `৳${(item.priceBdt * item.quantity).toLocaleString()}` : `$${(item.priceUsd * item.quantity).toFixed(2)}`;
                  return `
                    <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#f6f3f0] p-4 md:p-5 rounded-xl border border-[#eae8e5] transition-all hover:border-[#d1c4bd]">
                      <div class="flex items-center gap-4">
                        <div class="w-20 h-24 bg-cover bg-center rounded flex-shrink-0 border border-[#eae8e5]" style="background-image: url('${item.image}')"></div>
                        <div class="flex flex-col">
                          <span class="font-label-uppercase text-[10px] tracking-wider text-[#785748] uppercase font-bold">${item.edition || 'Artisanal Batch'}</span>
                          <h3 class="font-display-hero text-[18px] md:text-[20px] text-[#1b1c1a] leading-snug">${item.name}</h3>
                          <span class="font-body-sm text-[13px] text-[#4e4540]">${item.subtitle}</span>
                          ${renderBoxDetails(item.boxConfig)}
                          <span class="font-caption-price text-[15px] text-[#1b1c1a] font-bold mt-1">${itemPrice}</span>
                        </div>
                      </div>

                      <div class="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#d1c4bd]/30">
                        <!-- Quantity Stepper -->
                        <div class="flex items-center bg-white border border-[#d1c4bd] rounded shadow-xs">
                          <button data-qty-delta="-1" data-cart-id="${item.id}" class="w-8 h-8 flex items-center justify-center text-[#4e4540] hover:text-[#1b1c1a] transition-colors" type="button">
                            <span class="material-symbols-outlined text-[16px]">remove</span>
                          </button>
                          <span class="w-8 text-center font-body-md text-[14px] text-[#1b1c1a] font-semibold">${item.quantity}</span>
                          <button data-qty-delta="1" data-cart-id="${item.id}" class="w-8 h-8 flex items-center justify-center text-[#4e4540] hover:text-[#1b1c1a] transition-colors" type="button">
                            <span class="material-symbols-outlined text-[16px]">add</span>
                          </button>
                        </div>
                        
                        <!-- Remove button -->
                        <button data-remove-cart-id="${item.id}" aria-label="Remove item" class="text-[#80756f] hover:text-[#ba1a1a] transition-colors p-1" type="button">
                          <span class="material-symbols-outlined text-[20px]">delete_outline</span>
                        </button>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            `}

            <!-- Handwritten Calligraphy Gift Note Accordion Component -->
            <div class="bg-[#f6f3f0] rounded-xl overflow-hidden shadow-xs border border-[#eae8e5]">
              <button id="toggle-calligraphy-accordion" class="w-full p-5 md:p-6 flex items-center justify-between text-left hover:bg-[#eae8e5]/60 transition-colors" type="button">
                <div class="flex items-center gap-3">
                  <span class="material-symbols-outlined text-[#785748] text-[22px]">edit_note</span>
                  <div>
                    <span class="font-display-hero text-[18px] md:text-[20px] text-[#1b1c1a] block">Handwritten Calligraphy Gift Note</span>
                    <span class="font-body-sm text-[13px] text-[#4e4540]">Add a bespoke handwritten note on heavy cream cotton cardstock</span>
                  </div>
                </div>
                <span class="material-symbols-outlined text-[#4e4540] transition-transform duration-300 ${giftAccordionOpen ? 'rotate-180' : ''}">expand_more</span>
              </button>

              <div class="${giftAccordionOpen ? 'flex' : 'hidden'} px-5 md:px-6 pb-6 flex-col gap-4 border-t border-[#eae8e5] pt-4">
                
                <!-- Live Card Preview -->
                <div class="p-4 bg-white rounded border border-[#d1c4bd] flex flex-col gap-2 shadow-xs">
                  <div class="flex justify-between items-center text-xs">
                    <span class="font-label-uppercase text-[10px] tracking-widest text-[#785748] font-bold">Card Preview &amp; Font Style</span>
                    <span class="font-body-sm italic text-[#80756f]">Copperplate Calligraphy</span>
                  </div>
                  <div class="p-6 bg-[#fdfbf7] rounded border border-[#e8dfd1] shadow-inner min-h-[100px] flex items-center justify-center text-center">
                    <p id="live-gift-note-text" class="font-display-hero text-[17px] italic text-[#1b1c1a] leading-relaxed">
                      "${escapeHtml(state.giftNote) || 'Your personal calligraphy message will appear here...'}"
                    </p>
                  </div>
                </div>

                <!-- Input Textarea -->
                <div class="flex flex-col gap-1.5">
                  <label class="font-label-interactive text-[13px] text-[#1b1c1a] font-medium" for="gift-note-textarea">Your Personal Message</label>
                  <textarea id="gift-note-textarea" class="w-full p-3 bg-white rounded border border-[#d1c4bd] focus:border-[#1b1c1a] focus:outline-none font-body-md text-[14px] text-[#1b1c1a] resize-none transition-colors" rows="3" maxlength="250" placeholder="Write your heartfelt note...">${escapeHtml(state.giftNote)}</textarea>
                </div>

                <!-- Ribbon Color and Action -->
                <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-1">
                  <div class="flex items-center gap-3">
                    <span class="font-body-sm text-[13px] text-[#4e4540]">Ribbon Color:</span>
                    <div class="flex gap-2">
                      <button data-ribbon="#241913" class="w-6 h-6 rounded-full bg-[#241913] transition-all ${state.ribbonColor === '#241913' ? 'ring-2 ring-offset-2 ring-[#785748]' : 'hover:scale-110'}" title="Espresso Grosgrain" type="button"></button>
                      <button data-ribbon="#fed0bd" class="w-6 h-6 rounded-full bg-[#fed0bd] transition-all ${state.ribbonColor === '#fed0bd' ? 'ring-2 ring-offset-2 ring-[#785748]' : 'hover:scale-110'}" title="Raw Cream Linen" type="button"></button>
                      <button data-ribbon="#f3bd7b" class="w-6 h-6 rounded-full bg-[#f3bd7b] transition-all ${state.ribbonColor === '#f3bd7b' ? 'ring-2 ring-offset-2 ring-[#785748]' : 'hover:scale-110'}" title="Warm Caramel Silk" type="button"></button>
                    </div>
                  </div>
                  <button id="save-gift-note-btn" class="px-4 py-2 bg-[#785748] text-white rounded font-label-interactive text-[13px] hover:bg-[#1b1c1a] transition-colors" type="button">
                    Apply Gift Note (Complimentary)
                  </button>
                </div>

              </div>
            </div>

          </div>

          <!-- Right Column: Order Summary (5 cols) -->
          <div class="lg:col-span-5">
            <div class="bg-[#f6f3f0] p-6 md:p-8 rounded-xl shadow-xs flex flex-col gap-6 sticky top-28 border border-[#eae8e5]">
              <h2 class="font-display-hero text-[22px] text-[#1b1c1a] pb-3 border-b border-[#d1c4bd]/40">Order Summary</h2>
              
              <div class="flex flex-col gap-2.5 font-body-md text-[14px]">
                <div class="flex justify-between items-center text-[#4e4540]">
                  <span>Subtotal (${totals.totalItemsCount} items)</span>
                  <span class="font-caption-price text-[#1b1c1a] font-semibold">${subtotalStr}</span>
                </div>
                <div class="flex justify-between items-center text-[#4e4540]">
                  <div class="flex items-center gap-1.5">
                    <span>Chilled Delivery (Thermal Sealed)</span>
                    <span class="material-symbols-outlined text-[16px] text-[#785748]" title="Maintained at 4°C">ac_unit</span>
                  </div>
                  <span class="font-caption-price text-[#1b1c1a] font-semibold">${shippingStr}</span>
                </div>
                ${totals.discountBdt > 0 ? `
                  <div class="flex justify-between items-center text-[#785748] font-medium">
                    <span>${state.coupon.code} Coupon Discount</span>
                    <span class="font-caption-price font-bold">${discountStr}</span>
                  </div>
                ` : ''}
              </div>

              <!-- Promo Code Input -->
              <div class="flex flex-col gap-2 pt-2 border-t border-[#d1c4bd]/40">
                <span class="font-label-uppercase text-[11px] tracking-widest text-[#1b1c1a] uppercase font-bold">Promo Code</span>
                ${state.coupon.applied ? `
                  <div class="flex items-center gap-2">
                    <div class="flex-1 flex items-center justify-between px-3 py-2 bg-white rounded border border-[#1b1c1a]">
                      <span class="font-body-md text-[#1b1c1a] font-semibold tracking-wider">${state.coupon.code}</span>
                      <span class="material-symbols-outlined text-[#785748] text-[18px]">check_circle</span>
                    </div>
                    <button id="remove-coupon-btn" class="px-4 py-2 bg-[#eae8e5] text-[#1b1c1a] hover:bg-[#e5e2df] transition-colors rounded font-label-interactive text-[13px]" type="button">Remove</button>
                  </div>
                  <span class="font-body-sm text-[12px] text-[#785748]">Coupon ${state.coupon.code} applied successfully.</span>
                ` : `
                  <div class="flex items-center gap-2">
                    <input id="coupon-input" placeholder="e.g. WELCOME10 or ESHA2025" class="flex-1 px-3 py-2 bg-white rounded border border-[#d1c4bd] focus:outline-none focus:border-[#1b1c1a] font-body-sm text-[13px] uppercase tracking-wider" type="text"/>
                    <button id="apply-coupon-btn" class="px-4 py-2 bg-[#000000] text-white hover:bg-[#785748] transition-colors rounded font-label-interactive text-[13px]" type="button">Apply</button>
                  </div>
                `}
              </div>

              <!-- Total Calculation -->
              <div class="flex flex-col gap-1 pt-3 border-t border-[#d1c4bd]/40">
                <div class="flex justify-between items-baseline">
                  <span class="font-display-hero text-[20px] text-[#1b1c1a]">Total Amount</span>
                  <span class="font-display-hero text-[28px] md:text-[34px] text-[#1b1c1a] font-bold">${totalStr}</span>
                </div>
                <span class="font-body-sm text-[11px] text-[#80756f] text-right">Inclusive of all artisanal packaging &amp; taxes</span>
              </div>

              <!-- Proceed to Secure Checkout CTA -->
              <button data-nav="checkout" ${state.cart.length === 0 ? 'disabled' : ''} class="w-full py-4 bg-[#000000] text-[#ffffff] hover:bg-[#785748] disabled:opacity-50 disabled:cursor-not-allowed transition-all rounded font-label-interactive text-[13px] tracking-wider uppercase flex items-center justify-center gap-2 shadow-md cursor-pointer" type="button">
                <span>Proceed to Secure Checkout</span>
                <span class="material-symbols-outlined text-[18px]">lock</span>
              </button>

              <div class="flex items-center justify-center gap-4 text-[#80756f] font-body-sm text-[12px]">
                <div class="flex items-center gap-1">
                  <span class="material-symbols-outlined text-[16px]">verified_user</span>
                  <span>Encrypted SSL</span>
                </div>
                <span>•</span>
                <div class="flex items-center gap-1">
                  <span class="material-symbols-outlined text-[16px]">schedule</span>
                  <span>Fresh Morning Bakes</span>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  `;
}

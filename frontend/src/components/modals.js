import { state, getCartTotals } from '../state.js';
import { formatProductPrice, renderBoxDetails, escapeHtml } from '../utils.js';

export let wishlistModalOpen = false;
export let cartDrawerOpen = false;
export let orderSuccessModal = null; // { orderId, total, date, timeWindow, method }

export function setWishlistModal(open) {
  wishlistModalOpen = open;
}

export function setCartDrawer(open) {
  cartDrawerOpen = open;
}

export function setOrderSuccessModal(data) {
  orderSuccessModal = data;
}

export function renderWishlistModal() {
  if (!wishlistModalOpen) return '';

  const wishlistProducts = state.wishlist;

  return `
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div class="bg-[#fcf9f6] w-full max-w-xl rounded-2xl shadow-2xl border border-[#eae8e5] overflow-hidden flex flex-col max-h-[85vh]">
        <div class="p-6 border-b border-[#eae8e5] flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="material-symbols-outlined text-[#785748]">favorite</span>
            <h3 class="font-display-hero text-[22px] text-[#1b1c1a]">Your Atelier Wishlist</h3>
          </div>
          <button id="close-wishlist-btn" class="p-1 rounded hover:bg-[#eae8e5] text-[#80756f] hover:text-[#1b1c1a]">
            <span class="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div class="p-6 overflow-y-auto flex flex-col gap-4">
          ${wishlistProducts.length === 0 ? `
            <div class="py-12 text-center flex flex-col items-center gap-3">
              <span class="material-symbols-outlined text-4xl text-[#80756f]">favorite_border</span>
              <p class="font-body-md text-[#4e4540]">No items saved yet in your private wishlist.</p>
              <button data-nav="menu" id="wishlist-browse-menu" class="px-6 py-2.5 bg-[#000000] text-white rounded font-label-interactive text-xs uppercase tracking-wider">
                Explore Menu
              </button>
            </div>
          ` : `
            <div class="flex flex-col gap-3">
              ${wishlistProducts.map(p => `
                <div class="flex items-center justify-between p-3 bg-white rounded-xl border border-[#eae8e5] gap-4">
                  <div class="flex items-center gap-3">
                    <img src="${p.image}" class="w-16 h-16 object-cover rounded border border-[#eae8e5]"/>
                    <div>
                      <h4 class="font-display-hero text-[16px] text-[#1b1c1a]">${p.name}</h4>
                      <span class="font-body-sm text-[12px] text-[#80756f]">${formatProductPrice(p, state.currency)} • ${p.weight}</span>
                    </div>
                  </div>
                  <div class="flex items-center gap-2">
                    <button data-move-wishlist-id="${p.id}" class="px-3 py-1.5 bg-[#000000] text-white rounded text-xs font-label-interactive hover:bg-[#785748] transition-colors">
                      Move to Tray
                    </button>
                    <button data-wishlist-id="${p.id}" aria-label="Remove from wishlist" class="p-1.5 text-[#80756f] hover:text-[#ba1a1a]">
                      <span class="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    </div>
  `;
}

// Quick look at the tray from the header: lines, subtotal and a path to checkout
export function renderCartDrawer() {
  if (!cartDrawerOpen) return '';
  const totals = getCartTotals();
  const isBdt = state.currency === 'BDT';
  const money = (bdt, usd) => (isBdt ? `৳${bdt.toLocaleString()}` : `$${usd.toFixed(2)}`);
  const count = totals.totalItemsCount;

  return `
    <div class="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title">
      <div id="cart-drawer-scrim" class="absolute inset-0 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200"></div>
      <aside class="relative flex h-full w-full max-w-md flex-col bg-[#fcf9f6] shadow-2xl animate-in slide-in-from-right duration-300">
        <div class="flex items-center justify-between border-b border-[#eae8e5] p-5">
          <div class="flex items-center gap-2">
            <span class="material-symbols-outlined text-[#785748]">shopping_bag</span>
            <h3 id="cart-drawer-title" class="font-display-hero text-[22px] text-[#1b1c1a]">Your Atelier Tray</h3>
            ${count ? `<span class="font-body-sm text-[12px] text-[#80756f]">(${count} item${count === 1 ? '' : 's'})</span>` : ''}
          </div>
          <button id="close-cart-drawer-btn" aria-label="Close tray" class="rounded p-1 text-[#80756f] hover:bg-[#eae8e5] hover:text-[#1b1c1a]" type="button">
            <span class="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        ${state.cart.length === 0 ? `
          <div class="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
            <span class="material-symbols-outlined text-4xl text-[#80756f]">shopping_bag</span>
            <p class="font-body-md text-[#4e4540]">Your Atelier Tray is empty.</p>
            <button data-nav="menu" class="rounded bg-[#000000] px-6 py-2.5 font-label-interactive text-xs uppercase tracking-wider text-white hover:bg-[#785748]" type="button">Explore the menu</button>
          </div>
        ` : `
          <div class="flex flex-1 flex-col gap-3 overflow-y-auto p-5">
            ${!totals.isFreeDelivery ? `
              <p class="rounded-lg bg-[#f6f3f0] px-3 py-2 font-body-sm text-[12px] text-[#4e4540]">
                You are <span class="font-semibold text-[#1b1c1a]">${money(totals.amountAwayBdt, totals.amountAwayUsd)}</span> away from free chilled dispatch
              </p>
            ` : ''}
            ${state.cart.map(item => `
              <div class="flex gap-3 rounded-xl border border-[#eae8e5] bg-white p-3 ${item.pending ? 'opacity-70' : ''}">
                <img src="${item.image}" alt="" class="h-20 w-16 flex-shrink-0 rounded border border-[#eae8e5] object-cover"/>
                <div class="flex min-w-0 flex-1 flex-col">
                  <h4 class="font-display-hero text-[15px] leading-snug text-[#1b1c1a]">${escapeHtml(item.name)}</h4>
                  ${item.subtitle ? `<span class="font-body-sm text-[12px] text-[#80756f]">${escapeHtml(item.subtitle)}</span>` : ''}
                  ${renderBoxDetails(item.boxConfig, true)}
                  <div class="mt-auto flex items-center justify-between pt-2">
                    <div class="flex items-center rounded border border-[#d1c4bd] bg-white">
                      <button data-qty-delta="-1" data-cart-id="${item.id}" aria-label="Decrease quantity" class="flex h-7 w-7 items-center justify-center text-[#4e4540] hover:text-[#1b1c1a]" type="button">
                        <span class="material-symbols-outlined text-[15px]">remove</span>
                      </button>
                      <span class="w-7 text-center font-body-md text-[13px] font-semibold">${item.quantity}</span>
                      <button data-qty-delta="1" data-cart-id="${item.id}" aria-label="Increase quantity" class="flex h-7 w-7 items-center justify-center text-[#4e4540] hover:text-[#1b1c1a]" type="button">
                        <span class="material-symbols-outlined text-[15px]">add</span>
                      </button>
                    </div>
                    <span class="font-caption-price text-[14px] font-bold text-[#1b1c1a]">${money(item.priceBdt * item.quantity, item.priceUsd * item.quantity)}</span>
                  </div>
                </div>
                <button data-remove-cart-id="${item.id}" aria-label="Remove item" class="self-start p-1 text-[#80756f] hover:text-[#ba1a1a]" type="button">
                  <span class="material-symbols-outlined text-[18px]">delete_outline</span>
                </button>
              </div>
            `).join('')}
          </div>

          <div class="flex flex-col gap-3 border-t border-[#eae8e5] p-5">
            <div class="flex items-center justify-between font-body-md text-[14px]">
              <span class="text-[#4e4540]">Subtotal</span>
              <span class="font-bold text-[#1b1c1a]">${money(totals.subtotalBdt, totals.subtotalUsd)}</span>
            </div>
            <p class="font-body-sm text-[11px] text-[#80756f]">Delivery and vouchers are calculated at checkout.</p>
            <button data-nav="checkout" class="flex w-full items-center justify-center gap-2 rounded bg-[#000000] py-3.5 font-label-interactive text-[13px] uppercase tracking-wider text-white shadow-md hover:bg-[#785748]" type="button">
              Proceed to checkout
              <span class="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
            <button data-nav="cart" class="w-full rounded border border-[#d1c4bd] bg-white py-3 font-label-interactive text-[12px] uppercase tracking-wider text-[#1b1c1a] hover:bg-[#eae8e5]" type="button">
              View full tray & gift note
            </button>
          </div>
        `}
      </aside>
    </div>
  `;
}

export function renderOrderSuccessModal() {
  if (!orderSuccessModal) return '';

  return `
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in zoom-in-95 duration-200">
      <div class="bg-[#fcf9f6] w-full max-w-lg rounded-2xl shadow-2xl border border-[#eae8e5] overflow-hidden p-6 md:p-8 flex flex-col gap-6 text-center">
        
        <div class="w-16 h-16 rounded-full bg-[#f3ded4] text-[#785748] flex items-center justify-center mx-auto shadow-inner">
          <span class="material-symbols-outlined text-3xl">verified</span>
        </div>

        <div class="flex flex-col gap-1">
          <span class="font-label-uppercase text-[11px] text-[#785748] tracking-widest uppercase font-bold">Cold Chain Dispatched</span>
          <h2 class="font-display-hero text-[26px] md:text-[30px] text-[#1b1c1a]">Reservation Confirmed</h2>
          <p class="font-body-md text-[14px] text-[#4e4540]">
            Thank you. Your tiramisu reservation has been allocated to our Milanese morning batch.
          </p>
        </div>

        <!-- Reservation Details Pill -->
        <div class="bg-[#f6f3f0] p-4 rounded-xl border border-[#eae8e5] text-left flex flex-col gap-2 font-body-sm text-[13px]">
          <div class="flex justify-between">
            <span class="text-[#80756f]">Reservation No:</span>
            <span class="font-bold text-[#1b1c1a] font-mono">${orderSuccessModal.orderId}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-[#80756f]">Delivery:</span>
            <span class="font-medium text-[#1b1c1a] text-right">${orderSuccessModal.date} • ${orderSuccessModal.timeWindow}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-[#80756f]">Payment Method:</span>
            <span class="font-medium text-[#1b1c1a]">${orderSuccessModal.method}</span>
          </div>
          ${orderSuccessModal.trxId ? `
            <div class="flex justify-between">
              <span class="text-[#80756f]">bKash Transaction:</span>
              <span class="font-bold text-[#1b1c1a] font-mono">${orderSuccessModal.trxId}</span>
            </div>
          ` : ''}
          <div class="flex justify-between items-center pt-2 border-t border-[#d1c4bd]/40">
            <span class="text-[#80756f]">Cold Transit Status:</span>
            <span class="text-[#785748] font-semibold flex items-center gap-1">
              <span class="w-2 h-2 rounded-full bg-[#785748] animate-pulse"></span>
              4.1°C Chilled Vault Active
            </span>
          </div>
        </div>

        <div class="flex flex-col sm:flex-row gap-3">
          <button id="view-order-vault-btn" class="flex-1 py-3 bg-[#000000] text-white rounded font-label-interactive text-[13px] tracking-wider uppercase hover:bg-[#785748] transition-colors">
            ${state.user ? 'View in Vault' : 'Track this order'}
          </button>
          <button id="close-order-success-btn" class="flex-1 py-3 bg-white border border-[#d1c4bd] text-[#1b1c1a] rounded font-label-interactive text-[13px] tracking-wider uppercase hover:bg-[#eae8e5] transition-colors">
            Back to Home
          </button>
        </div>

      </div>
    </div>
  `;
}

export function renderToast() {
  if (!state.toastMessage) return '';
  return `
    <div class="fixed bottom-6 right-6 z-50 bg-[#1b1c1a] text-white px-5 py-3.5 rounded-xl shadow-xl flex items-center gap-3 border border-[#785748] animate-in slide-in-from-bottom-5 duration-300">
      <span class="material-symbols-outlined text-[#f3bd7b] text-[20px]">check_circle</span>
      <span class="font-body-md text-[13px] font-medium">${state.toastMessage}</span>
    </div>
  `;
}

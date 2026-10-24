import { state, toggleWishlist, addToCart, navigateTo } from '../state.js';
import { PRODUCTS } from '../data/products.js';
import { formatProductPrice } from '../utils.js';

export let wishlistModalOpen = false;
export let orderSuccessModal = null; // { orderId, total, date, timeWindow, method }

export function setWishlistModal(open) {
  wishlistModalOpen = open;
}

export function setOrderSuccessModal(data) {
  orderSuccessModal = data;
}

export function renderWishlistModal() {
  if (!wishlistModalOpen) return '';

  const wishlistProducts = PRODUCTS.filter(p => state.wishlist.includes(p.id));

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

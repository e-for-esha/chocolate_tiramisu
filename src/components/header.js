import { state, getCartTotals } from '../state.js';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'menu', label: 'Menu' },
  // { id: 'build-box', label: 'Build a Box' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'contact', label: 'Contact' }
];

function navPillClass(isActive) {
  return `font-label-interactive text-[12px] tracking-wider uppercase transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#785748] ${isActive ? 'bg-white/85 text-[#1b1c1a] font-semibold shadow-sm' : 'text-[#4e4540] hover:bg-white/60 hover:text-[#1b1c1a]'}`;
}

function currencyButtonClass(curr, heightClass = 'min-h-8') {
  return `${heightClass} rounded-full px-3 transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#785748] ${state.currency === curr ? 'bg-white/90 text-[#1b1c1a] shadow-sm' : 'hover:bg-white/55 hover:text-[#1b1c1a]'}`;
}

function currencyOptions(heightClass) {
  return `
    <button data-currency="BDT" aria-pressed="${state.currency === 'BDT'}" class="${currencyButtonClass('BDT', heightClass)}">৳ BDT</button>
    <button data-currency="USD" aria-pressed="${state.currency === 'USD'}" class="${currencyButtonClass('USD', heightClass)}">$ USD</button>
  `;
}

export function renderHeader() {
  const totals = getCartTotals();
  const active = state.activePage;
  const menuOpen = state.mobileMenuOpen;
  const menuAnim = state.mobileMenuClosing ? 'animate-header-menu-out' : 'animate-header-menu-in';
  const scrimAnim = state.mobileMenuClosing ? 'animate-header-scrim-out' : 'animate-header-scrim-in';

  return `
    <header class="fixed inset-x-0 top-0 z-50 px-3 pt-2 md:px-6 md:pt-3">
      ${menuOpen ? `
        <div id="mobile-menu-scrim" class="fixed inset-0 z-40 bg-[#241913]/20 md:hidden ${scrimAnim}"></div>
      ` : ''}
      <div class="relative mx-auto flex h-[68px] w-full max-w-[1440px] items-center justify-between rounded-2xl border border-white/80 bg-[#fcf9f6]/75 px-4 shadow-[0_12px_40px_rgba(36,25,19,0.12)] backdrop-blur-2xl backdrop-saturate-150 md:px-8 lg:px-10">

        <!-- Brand Logo & Mobile Menu Trigger -->
        <div class="flex items-center gap-3 md:gap-4">
          <button id="mobile-menu-toggle" type="button" aria-label="Toggle navigation menu" aria-expanded="${menuOpen}" aria-controls="mobile-nav-panel" class="md:hidden flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#4e4540] transition-colors duration-200 hover:bg-white/70 hover:text-[#1b1c1a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#785748] ${menuOpen ? 'bg-white/85 text-[#1b1c1a]' : ''}">
            <span class="material-symbols-outlined absolute text-[22px] transition-all duration-200 ease-out ${menuOpen ? 'rotate-90 scale-75 opacity-0' : 'rotate-0 scale-100 opacity-100'}">menu</span>
            <span class="material-symbols-outlined absolute text-[22px] transition-all duration-200 ease-out ${menuOpen ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-75 opacity-0'}">close</span>
          </button>
          <img alt="Brand logo" class="h-8 w-auto object-contain cursor-pointer" data-nav="home" src="https://lh3.googleusercontent.com/aida/AEtjO1UI2TbVuMaJLsBtbzBP5SXDTbdztBq6O4a881pZ1HJdPSRPRfzkbcL5XqHDTzMlsvRm3P3-0Ha0NRfExKscA53P97W0m2Sg3Rd4Y1A0wgG8jhgnFydHq06HIWss0KLNaksqRD0-OiFDrkh2L-5LbFblQ7MdZ7nV3Tod0X0kCqkyUsmwIcR2QSmzAoIBa-1plQN_0bvdrgifeEfG38ozHn-WlD4_OEgOCEF8T-H9Lx2a_8jufNHGpaSSscjf"/>
        </div>

        <!-- Center Navigation -->
        <nav class="hidden md:flex items-center gap-1 rounded-full border border-white/70 bg-white/35 p-1 shadow-inner shadow-white/50">
          ${NAV_ITEMS.map(item => `
            <button data-nav="${item.id}" aria-current="${active === item.id ? 'page' : 'false'}" class="min-h-10 rounded-full px-4 ${navPillClass(active === item.id)}">
              ${item.label}
            </button>
          `).join('')}
        </nav>

        <!-- Mobile Navigation Panel -->
        ${menuOpen ? `
        <nav id="mobile-nav-panel" aria-label="Mobile" class="md:hidden absolute inset-x-0 top-[calc(100%+0.5rem)] z-10 flex flex-col gap-1 rounded-2xl border border-white/80 bg-[#fcf9f6]/95 p-2 shadow-[0_12px_40px_rgba(36,25,19,0.12)] backdrop-blur-2xl backdrop-saturate-150 ${menuAnim}">
          ${NAV_ITEMS.map(item => `
            <button data-nav="${item.id}" aria-current="${active === item.id ? 'page' : 'false'}" class="flex min-h-11 w-full items-center justify-between rounded-xl px-4 text-left ${navPillClass(active === item.id)}">
              ${item.label}
              <span class="material-symbols-outlined text-[18px] opacity-60">arrow_forward</span>
            </button>
          `).join('')}

          <!-- Currency Toggle -->
          <div class="mt-1 flex items-center justify-between gap-3 border-t border-[#d1c4bd]/40 px-4 pt-3 pb-1">
            <span class="font-label-uppercase text-[11px] tracking-[0.14em] uppercase text-[#80756f]">Currency</span>
            <div class="flex min-h-10 items-center rounded-full border border-white/75 bg-white/45 p-1 text-[11px] font-medium text-[#4e4540] shadow-sm shadow-[#241913]/5">
${currencyOptions('min-h-11')}
            </div>
          </div>
        </nav>
        ` : ''}

        <!-- Right Utilities -->
        <div class="flex items-center gap-3 md:gap-4">
          
          <!-- Currency Toggle -->
          <div class="hidden sm:flex min-h-10 items-center rounded-full border border-white/75 bg-white/45 p-1 text-[11px] font-medium text-[#4e4540] shadow-sm shadow-[#241913]/5">
            ${currencyOptions()}
          </div>

          <!-- Wishlist Button -->
          <button data-nav="wishlist" aria-label="View Wishlist" class="relative flex h-11 w-11 items-center justify-center rounded-full text-[#4e4540] transition-all duration-200 hover:bg-white/70 hover:text-[#1b1c1a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#785748]">
            <span class="material-symbols-outlined text-[21px] ${state.wishlist.length > 0 ? 'text-[#785748]' : ''}">favorite</span>
            ${state.wishlist.length > 0 ? `<span class="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-[#fed0bd] text-[#785748] font-label-uppercase text-[10px] flex items-center justify-center font-bold">${state.wishlist.length}</span>` : ''}
          </button>

          <!-- Cart Drawer / Tray Button -->
          <button data-nav="cart" aria-label="Open Cart Drawer" class="relative flex h-11 w-11 items-center justify-center rounded-full text-[#4e4540] transition-all duration-200 hover:bg-white/70 hover:text-[#1b1c1a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#785748]">
            <span class="material-symbols-outlined text-[21px]">shopping_bag</span>
            <span class="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-[#241913] text-[#ffffff] font-label-uppercase text-[10px] leading-tight flex items-center justify-center font-bold">
              ${totals.totalItemsCount}
            </span>
          </button>

          <!-- Account Button -->
          <button data-nav="account" aria-label="Account Access" class="ml-1 flex h-11 w-11 items-center justify-center rounded-full transition-transform duration-200 hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#785748]">
            <div class="flex h-9 w-9 items-center justify-center rounded-full shadow-sm ring-2 ring-white/80 transition-colors ${state.user ? 'bg-[#785748]' : 'bg-[#241913]'}">
              <span class="material-symbols-outlined text-[#ffffff] text-[18px]">person</span>
            </div>
          </button>
        </div>

      </div>
    </header>
  `;
}

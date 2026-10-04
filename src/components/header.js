import { state, getCartTotals } from '../state.js';

export function renderHeader() {
  const totals = getCartTotals();
  const active = state.activePage;

  return `
    <header class="fixed inset-x-0 top-0 z-50 px-3 pt-2 md:px-6 md:pt-3">
      <div class="mx-auto flex h-[68px] w-full max-w-[1440px] items-center justify-between rounded-2xl border border-white/80 bg-[#fcf9f6]/75 px-4 shadow-[0_12px_40px_rgba(36,25,19,0.12)] backdrop-blur-2xl backdrop-saturate-150 md:px-8 lg:px-10">
        
        <!-- Brand Logo & Title -->
        <div class="flex items-center gap-3">
          <img alt="Brand logo" class="h-8 w-auto object-contain cursor-pointer" data-nav="home" src="https://lh3.googleusercontent.com/aida/AEtjO1UI2TbVuMaJLsBtbzBP5SXDTbdztBq6O4a881pZ1HJdPSRPRfzkbcL5XqHDTzMlsvRm3P3-0Ha0NRfExKscA53P97W0m2Sg3Rd4Y1A0wgG8jhgnFydHq06HIWss0KLNaksqRD0-OiFDrkh2L-5LbFblQ7MdZ7nV3Tod0X0kCqkyUsmwIcR2QSmzAoIBa-1plQN_0bvdrgifeEfG38ozHn-WlD4_OEgOCEF8T-H9Lx2a_8jufNHGpaSSscjf"/>
        </div>

        <!-- Center Navigation -->
        <nav class="hidden md:flex items-center gap-1 rounded-full border border-white/70 bg-white/35 p-1 shadow-inner shadow-white/50">
          <button data-nav="home" class="min-h-10 rounded-full px-4 font-label-interactive text-[12px] tracking-wider uppercase transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#785748] ${active === 'home' ? 'bg-white/85 text-[#1b1c1a] font-semibold shadow-sm' : 'text-[#4e4540] hover:bg-white/60 hover:text-[#1b1c1a]'}">
            Home
          </button>
          <button data-nav="menu" class="min-h-10 rounded-full px-4 font-label-interactive text-[12px] tracking-wider uppercase transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#785748] ${active === 'menu' ? 'bg-white/85 text-[#1b1c1a] font-semibold shadow-sm' : 'text-[#4e4540] hover:bg-white/60 hover:text-[#1b1c1a]'}">
            Menu
          </button>
          <!--
          <button data-nav="build-box" class="min-h-10 rounded-full px-4 font-label-interactive text-[12px] tracking-wider uppercase transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#785748] ${active === 'build-box' ? 'bg-white/85 text-[#1b1c1a] font-semibold shadow-sm' : 'text-[#4e4540] hover:bg-white/60 hover:text-[#1b1c1a]'}">
            Build a Box
          </button>
          -->
          <button data-nav="gallery" class="min-h-10 rounded-full px-4 font-label-interactive text-[12px] tracking-wider uppercase transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#785748] ${active === 'gallery' ? 'bg-white/85 text-[#1b1c1a] font-semibold shadow-sm' : 'text-[#4e4540] hover:bg-white/60 hover:text-[#1b1c1a]'}">
            Gallery
          </button>
          <button data-nav="contact" class="min-h-10 rounded-full px-4 font-label-interactive text-[12px] tracking-wider uppercase transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#785748] ${active === 'contact' ? 'bg-white/85 text-[#1b1c1a] font-semibold shadow-sm' : 'text-[#4e4540] hover:bg-white/60 hover:text-[#1b1c1a]'}">
            Contact
          </button>
        </nav>

        <!-- Right Utilities -->
        <div class="flex items-center gap-3 md:gap-4">
          
          <!-- Currency Toggle -->
          <div class="hidden sm:flex min-h-10 items-center rounded-full border border-white/75 bg-white/45 p-1 text-[11px] font-medium text-[#4e4540] shadow-sm shadow-[#241913]/5">
            <button id="toggle-curr-bdt" class="min-h-8 rounded-full px-3 transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#785748] ${state.currency === 'BDT' ? 'bg-white/90 text-[#1b1c1a] shadow-sm' : 'hover:bg-white/55 hover:text-[#1b1c1a]'}">৳ BDT</button>
            <button id="toggle-curr-usd" class="min-h-8 rounded-full px-3 transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#785748] ${state.currency === 'USD' ? 'bg-white/90 text-[#1b1c1a] shadow-sm' : 'hover:bg-white/55 hover:text-[#1b1c1a]'}">$ USD</button>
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

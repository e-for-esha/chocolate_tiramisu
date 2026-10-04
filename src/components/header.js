import { state, getCartTotals } from '../state.js';

export function renderHeader() {
  const totals = getCartTotals();
  const active = state.activePage;

  return `
    <header class="fixed top-0 w-full z-50 bg-[#fcf9f6]/90 backdrop-blur-md border-b border-[#eae8e5] shadow-[0_1px_8px_rgba(28,18,12,0.04)]">
      <div class="h-20 w-full px-4 md:px-8 lg:px-16 flex items-center justify-between">
        
        <!-- Brand Logo & Title -->
        <div class="flex items-center gap-3">
          <img alt="Brand logo" class="h-8 w-auto object-contain cursor-pointer" data-nav="home" src="https://lh3.googleusercontent.com/aida/AEtjO1UI2TbVuMaJLsBtbzBP5SXDTbdztBq6O4a881pZ1HJdPSRPRfzkbcL5XqHDTzMlsvRm3P3-0Ha0NRfExKscA53P97W0m2Sg3Rd4Y1A0wgG8jhgnFydHq06HIWss0KLNaksqRD0-OiFDrkh2L-5LbFblQ7MdZ7nV3Tod0X0kCqkyUsmwIcR2QSmzAoIBa-1plQN_0bvdrgifeEfG38ozHn-WlD4_OEgOCEF8T-H9Lx2a_8jufNHGpaSSscjf"/>
          <button data-nav="home" class="text-left font-display-hero text-[19px] md:text-[21px] tracking-tight text-[#1b1c1a] hover:text-[#785748] transition-colors focus:outline-none">
            Chocolate Tiramisu <span class="italic font-normal text-[#785748]">by Esha</span>
          </button>
        </div>

        <!-- Center Navigation -->
        <nav class="hidden md:flex items-center gap-7">
          <button data-nav="menu" class="font-label-interactive text-[13px] tracking-wider uppercase py-1 transition-all focus:outline-none ${active === 'menu' ? 'text-[#1b1c1a] font-semibold border-b-2 border-[#785748]' : 'text-[#4e4540] hover:text-[#1b1c1a]'}">
            Menu
          </button>
          <button data-nav="build-box" class="font-label-interactive text-[13px] tracking-wider uppercase py-1 transition-all focus:outline-none ${active === 'build-box' ? 'text-[#1b1c1a] font-semibold border-b-2 border-[#785748]' : 'text-[#4e4540] hover:text-[#1b1c1a]'}">
            Build a Box
          </button>
          <button data-nav="gallery" class="font-label-interactive text-[13px] tracking-wider uppercase py-1 transition-all focus:outline-none ${active === 'gallery' ? 'text-[#1b1c1a] font-semibold border-b-2 border-[#785748]' : 'text-[#4e4540] hover:text-[#1b1c1a]'}">
            Gallery
          </button>
        </nav>

        <!-- Right Utilities -->
        <div class="flex items-center gap-3 md:gap-4">
          
          <!-- Currency Toggle -->
          <div class="hidden sm:flex items-center bg-[#eae8e5] p-0.5 rounded text-[11px] font-medium text-[#4e4540]">
            <button id="toggle-curr-bdt" class="px-2 py-0.5 rounded transition-all ${state.currency === 'BDT' ? 'bg-[#ffffff] text-[#1b1c1a] shadow-xs' : 'hover:text-[#1b1c1a]'}">৳ BDT</button>
            <button id="toggle-curr-usd" class="px-2 py-0.5 rounded transition-all ${state.currency === 'USD' ? 'bg-[#ffffff] text-[#1b1c1a] shadow-xs' : 'hover:text-[#1b1c1a]'}">$ USD</button>
          </div>

          <!-- Wishlist Button -->
          <button data-nav="wishlist" aria-label="View Wishlist" class="relative text-[#4e4540] hover:text-[#1b1c1a] transition-colors p-1.5 flex items-center justify-center focus:outline-none">
            <span class="material-symbols-outlined text-[21px] ${state.wishlist.length > 0 ? 'text-[#785748]' : ''}">favorite</span>
            ${state.wishlist.length > 0 ? `<span class="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-[#fed0bd] text-[#785748] font-label-uppercase text-[10px] flex items-center justify-center font-bold">${state.wishlist.length}</span>` : ''}
          </button>

          <!-- Cart Drawer / Tray Button -->
          <button data-nav="cart" aria-label="Open Cart Drawer" class="relative text-[#4e4540] hover:text-[#1b1c1a] transition-colors p-1.5 flex items-center justify-center focus:outline-none">
            <span class="material-symbols-outlined text-[21px]">shopping_bag</span>
            <span class="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-[#241913] text-[#ffffff] font-label-uppercase text-[10px] leading-tight flex items-center justify-center font-bold">
              ${totals.totalItemsCount}
            </span>
          </button>

          <!-- Account Button -->
          <button data-nav="account" aria-label="Account Access" class="flex items-center justify-center focus:outline-none ml-1">
            <div class="w-8 h-8 rounded-full ${state.user ? 'bg-[#785748]' : 'bg-[#000000]'} flex items-center justify-center transition-colors">
              <span class="material-symbols-outlined text-[#ffffff] text-[18px]">person</span>
            </div>
          </button>
        </div>

      </div>
    </header>
  `;
}

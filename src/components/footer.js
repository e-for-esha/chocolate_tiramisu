export function renderFooter() {
  return `
    <footer class="w-full bg-[#f6f3f0] text-[#4e4540] border-t border-[#eae8e5] mt-16">
      <div class="w-full px-4 md:px-8 lg:px-16 py-12 md:py-16">
        <div class="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 pb-12 border-b border-[#d1c4bd]/40">
          
          <!-- Column 1: Brand & Atelier Cities -->
          <div class="md:col-span-5 flex flex-col gap-3">
            <div class="flex items-center gap-2">
              <span class="font-display-hero text-[22px] text-[#1b1c1a]">Chocolate Tiramisu</span>
              <span class="font-display-hero text-[20px] italic text-[#785748]">by Esha</span>
            </div>
            <p class="font-body-md text-[14px] text-[#4e4540] max-w-sm leading-relaxed">
              Handcrafted Italian mascarpone layered with bespoke cocoa sablé, single-origin espresso soak, and artisanal dark chocolate crisps. Made fresh daily in limited ateliers.
            </p>
            <div class="pt-2">
              <span class="font-label-uppercase text-[11px] tracking-widest uppercase text-[#785748] font-semibold">
                Milano • Roma • London
              </span>
            </div>
          </div>

          <!-- Column 2: Shop -->
          <div class="md:col-span-2 md:col-start-7 flex flex-col gap-3">
            <span class="font-label-uppercase text-[11px] tracking-widest uppercase text-[#1b1c1a] font-bold">Shop</span>
            <div class="flex flex-col gap-2">
              <button data-nav="menu" class="text-left font-body-sm text-[13px] text-[#4e4540] hover:text-[#1b1c1a] transition-colors">Tiramisu Menu</button>
              <button data-nav="build-box" class="text-left font-body-sm text-[13px] text-[#4e4540] hover:text-[#1b1c1a] transition-colors">Build a Tasting Box</button>
              <button data-nav="menu" class="text-left font-body-sm text-[13px] text-[#4e4540] hover:text-[#1b1c1a] transition-colors">Signature Tin Editions</button>
              <button data-nav="menu" class="text-left font-body-sm text-[13px] text-[#4e4540] hover:text-[#1b1c1a] transition-colors">Corporate Gifting</button>
            </div>
          </div>

          <!-- Column 3: Information -->
          <div class="md:col-span-2 flex flex-col gap-3">
            <span class="font-label-uppercase text-[11px] tracking-widest uppercase text-[#1b1c1a] font-bold">Information</span>
            <div class="flex flex-col gap-2">
              <button data-nav="home" class="text-left font-body-sm text-[13px] text-[#4e4540] hover:text-[#1b1c1a] transition-colors">Brand Philosophy</button>
              <button data-nav="home" class="text-left font-body-sm text-[13px] text-[#4e4540] hover:text-[#1b1c1a] transition-colors">Courier & Cold Delivery</button>
              <button data-nav="menu" class="text-left font-body-sm text-[13px] text-[#4e4540] hover:text-[#1b1c1a] transition-colors">Dietary & Ingredients</button>
              <button data-nav="checkout" class="text-left font-body-sm text-[13px] text-[#4e4540] hover:text-[#1b1c1a] transition-colors">Order Tracking</button>
            </div>
          </div>

          <!-- Column 4: Connect -->
          <div class="md:col-span-2 flex flex-col gap-3">
            <span class="font-label-uppercase text-[11px] tracking-widest uppercase text-[#1b1c1a] font-bold">Connect</span>
            <div class="flex flex-col gap-2">
              <button data-nav="gallery" class="text-left font-body-sm text-[13px] text-[#4e4540] hover:text-[#1b1c1a] transition-colors">Visual Journal</button>
              <button data-nav="account" class="text-left font-body-sm text-[13px] text-[#4e4540] hover:text-[#1b1c1a] transition-colors">Private Masterclasses</button>
              <button data-nav="contact" class="text-left font-body-sm text-[13px] text-[#4e4540] hover:text-[#1b1c1a] transition-colors">Contact the Atelier</button>
              <a href="mailto:atelier@esha-tiramisu.com" class="font-body-sm text-[12px] text-[#80756f] pt-1 hover:text-[#785748]">atelier@esha-tiramisu.com</a>
            </div>
          </div>

        </div>

        <!-- Footer Bottom Bar -->
        <div class="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[#80756f] font-body-sm text-[12px]">
          <p>© 2025 Chocolate Tiramisu by Esha. All artisanal rights reserved.</p>
          <div class="flex items-center gap-6">
            <span class="hover:text-[#1b1c1a] cursor-pointer transition-colors" onclick="alert('All packaging is 100% recyclable, compostable mycelium cold insulated.')">Privacy Policy</span>
            <span class="hover:text-[#1b1c1a] cursor-pointer transition-colors" onclick="alert('Tasting reserve terms: Stored at 4°C, best consumed within 72 hours of unsealing.')">Terms of Tasting</span>
            <span class="hover:text-[#1b1c1a] cursor-pointer transition-colors" onclick="alert('Contains: Dairy (Mascarpone), Eggs, Wheat. Nut-free variants prepared in dedicated sterilized zones.')">Allergen Guide</span>
          </div>
        </div>

      </div>
    </footer>
  `;
}

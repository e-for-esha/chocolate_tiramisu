import { state, addToCart } from '../state.js';
import { renderCustomSelect } from '../components/customSelect.js';
import { escapeHtml } from '../utils.js';

export let boxConfig = {
  size: 4, // 4 or 6
  slots: [
    'Classic Ethiopian Espresso',
    '72% Venezuelan Dark Cacao',
    'Piedmont Hazelnut Praline',
    'Madagascar Vanilla Decaf'
  ],
  ribbon: '#241913',
  waxSeal: true,
  cardMessage: 'A bespoke curation of slow-crafted Italian layers.'
};

export const BOX_FLAVORS = [
  { name: 'Classic Ethiopian Espresso', note: 'Bergamot & dark cocoa crema', color: '#241913' },
  { name: '72% Venezuelan Dark Cacao', note: 'Single-origin bitter sweet crisps', color: '#1b1c1a' },
  { name: 'Piedmont Hazelnut Praline', note: 'Toasted gianduja crunch', color: '#785748' },
  { name: 'Madagascar Vanilla Decaf', note: 'Whipped Tahitian bean cream', color: '#d6c3b8' },
  { name: 'Smoked Sea Salt Caramel', note: 'Warm amber ribbons & sea fleur', color: '#f3bd7b' },
  { name: 'Spiced Sicilian Marsala', note: 'Vintage barrel aged reduction', color: '#5e4032' }
];

export function setBoxSize(size) {
  boxConfig.size = size;
  if (size === 4) {
    boxConfig.slots = boxConfig.slots.slice(0, 4);
  } else if (boxConfig.slots.length < 6) {
    boxConfig.slots.push('Smoked Sea Salt Caramel', 'Spiced Sicilian Marsala');
  }
}

export function setSlotFlavor(index, flavorName) {
  boxConfig.slots[index] = flavorName;
}

export function renderBuildBoxView() {
  const isBdt = state.currency === 'BDT';
  const boxPrice = boxConfig.size === 4 ? (isBdt ? 1370 : 35) : (isBdt ? 1980 : 50);
  const formattedPrice = isBdt ? `৳${boxPrice.toLocaleString()}` : `$${boxPrice.toFixed(2)}`;

  return `
    <div class="flex flex-col w-full bg-[#fcf9f6] text-[#1b1c1a]">
      <div class="w-full px-4 md:px-8 lg:px-16 py-10 md:py-16">
        
        <!-- Header Section -->
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-6 border-b border-[#eae8e5]">
          <div class="flex flex-col gap-1 max-w-2xl">
            <span class="font-label-uppercase text-[11px] tracking-widest uppercase text-[#785748] font-bold">Bespoke Curation</span>
            <h1 class="font-display-hero text-[32px] md:text-[48px] text-[#1b1c1a] tracking-tight leading-tight">Build Your Atelier Tasting Box</h1>
            <p class="font-body-lg text-[15px] md:text-[17px] text-[#4e4540] mt-1">Select your preferred miniature tiramisu creations, finished with hand-tied grosgrain ribbon and a wax-sealed calligraphy card.</p>
          </div>
          <div class="flex items-center gap-3">
            <span class="font-display-hero text-[24px] text-[#1b1c1a] font-bold">${formattedPrice}</span>
            <button id="add-custom-box-btn" class="px-6 py-3 bg-[#000000] text-white rounded font-label-interactive text-[13px] uppercase tracking-wider hover:bg-[#785748] transition-colors shadow-sm">
              Add Box to Tray
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          <!-- Left: Box Size & Flavors Builder (8 cols) -->
          <div class="lg:col-span-8 flex flex-col gap-8">
            
            <!-- Step 1: Size Selector -->
            <div class="bg-[#f6f3f0] p-6 rounded-xl border border-[#eae8e5] flex flex-col gap-4">
              <span class="font-label-uppercase text-[11px] tracking-widest text-[#785748] font-bold">Step 1 • Select Box Architecture</span>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button data-box-size="4" class="p-5 rounded-lg border text-left transition-all ${boxConfig.size === 4 ? 'border-[#1b1c1a] bg-white ring-1 ring-[#1b1c1a] shadow-xs' : 'border-[#d1c4bd] bg-white/60 hover:bg-white'}">
                  <div class="flex justify-between items-center mb-1">
                    <span class="font-display-hero text-[18px]">Milanese Quartet (4 Tins)</span>
                    <span class="font-caption-price font-bold">${isBdt ? '৳1,370' : '$35.00'}</span>
                  </div>
                  <span class="font-body-sm text-[13px] text-[#80756f]">4 individual 200g artisanal cups. Ideal for intimate dinners.</span>
                </button>

                <button data-box-size="6" class="p-5 rounded-lg border text-left transition-all ${boxConfig.size === 6 ? 'border-[#1b1c1a] bg-white ring-1 ring-[#1b1c1a] shadow-xs' : 'border-[#d1c4bd] bg-white/60 hover:bg-white'}">
                  <div class="flex justify-between items-center mb-1">
                    <span class="font-display-hero text-[18px]">Grand Tasting (6 Tins)</span>
                    <span class="font-caption-price font-bold">${isBdt ? '৳1,980' : '$50.00'}</span>
                  </div>
                  <span class="font-body-sm text-[13px] text-[#80756f]">Complete flight covering every flavor profile and seasonal reserve.</span>
                </button>
              </div>
            </div>

            <!-- Step 2: Selected Box Slots -->
            <div class="bg-[#f6f3f0] p-6 rounded-xl border border-[#eae8e5] flex flex-col gap-4">
              <div class="flex justify-between items-center">
                <span class="font-label-uppercase text-[11px] tracking-widest text-[#785748] font-bold">Step 2 • Your Box Slots (${boxConfig.slots.length} of ${boxConfig.size})</span>
                <span class="font-body-sm text-[12px] text-[#80756f]">Click any slot to reassign</span>
              </div>
              
              <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                ${Array.from({ length: boxConfig.size }).map((_, i) => {
                  const assigned = boxConfig.slots[i] || 'Select Flavor';
                  return `
                    <div class="bg-white p-4 rounded-lg border border-[#d1c4bd] flex flex-col gap-1 shadow-xs relative">
                      <span class="font-label-uppercase text-[10px] text-[#785748] font-bold">Slot 0${i + 1}</span>
                      <h4 class="font-display-hero text-[15px] text-[#1b1c1a] leading-tight">${assigned}</h4>
                      <div class="w-full mt-2">
                        ${renderCustomSelect({
                          id: `slot-select-${i}`,
                          selectedValue: assigned,
                          options: BOX_FLAVORS.map(f => ({ value: f.name, label: f.name, subtext: f.note })),
                          extraClass: 'w-full'
                        })}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>

            <!-- Available Flavors Gallery -->
            <div class="bg-[#f6f3f0] p-6 rounded-xl border border-[#eae8e5] flex flex-col gap-4">
              <span class="font-label-uppercase text-[11px] tracking-widest text-[#1b1c1a] font-bold uppercase">Atelier Mini Tin Profiles</span>
              <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                ${BOX_FLAVORS.map(f => `
                  <div class="p-3 bg-white rounded border border-[#eae8e5] flex flex-col gap-1">
                    <span class="font-display-hero text-[14px] text-[#1b1c1a]">${f.name}</span>
                    <span class="font-body-sm text-[12px] text-[#80756f]">${f.note}</span>
                  </div>
                `).join('')}
              </div>
            </div>

          </div>

          <!-- Right: Presentation & Card Customizer (4 cols) -->
          <div class="lg:col-span-4 flex flex-col gap-6 sticky top-28">
            
            <div class="bg-[#f6f3f0] p-6 rounded-xl border border-[#eae8e5] flex flex-col gap-5 shadow-xs">
              <h3 class="font-display-hero text-[20px] text-[#1b1c1a]">Presentation &amp; Packaging</h3>

              <!-- Ribbon Selection -->
              <div class="flex flex-col gap-2">
                <span class="font-label-uppercase text-[11px] text-[#4e4540] font-semibold">Bespoke Ribbon</span>
                <div class="grid grid-cols-3 gap-2">
                  <button data-box-ribbon="#241913" class="p-2 bg-white rounded border text-center text-xs flex flex-col items-center gap-1.5 transition-all ${boxConfig.ribbon === '#241913' ? 'border-[#1b1c1a] ring-1 ring-[#1b1c1a]' : 'border-[#d1c4bd]'}">
                    <span class="w-4 h-4 rounded-full bg-[#241913]"></span>
                    <span>Espresso</span>
                  </button>
                  <button data-box-ribbon="#fed0bd" class="p-2 bg-white rounded border text-center text-xs flex flex-col items-center gap-1.5 transition-all ${boxConfig.ribbon === '#fed0bd' ? 'border-[#1b1c1a] ring-1 ring-[#1b1c1a]' : 'border-[#d1c4bd]'}">
                    <span class="w-4 h-4 rounded-full bg-[#fed0bd]"></span>
                    <span>Raw Linen</span>
                  </button>
                  <button data-box-ribbon="#f3bd7b" class="p-2 bg-white rounded border text-center text-xs flex flex-col items-center gap-1.5 transition-all ${boxConfig.ribbon === '#f3bd7b' ? 'border-[#1b1c1a] ring-1 ring-[#1b1c1a]' : 'border-[#d1c4bd]'}">
                    <span class="w-4 h-4 rounded-full bg-[#f3bd7b]"></span>
                    <span>Caramel</span>
                  </button>
                </div>
              </div>

              <!-- Wax Seal Option -->
              <label class="flex items-center gap-3 cursor-pointer pt-2 border-t border-[#d1c4bd]/40">
                <input id="box-wax-seal" type="checkbox" ${boxConfig.waxSeal ? 'checked' : ''} class="accent-[#000000] w-4 h-4"/>
                <div>
                  <span class="font-label-interactive text-[13px] font-semibold block text-[#1b1c1a]">Hand-Pressed Gold Wax Seal</span>
                  <span class="font-body-sm text-[12px] text-[#80756f]">Stamped with Esha monogram crest</span>
                </div>
              </label>

              <!-- Card Message -->
              <div class="flex flex-col gap-2 pt-2 border-t border-[#d1c4bd]/40">
                <span class="font-label-uppercase text-[11px] text-[#4e4540] font-semibold">Included Calligraphy Card</span>
                <textarea id="box-card-input" class="w-full bg-white p-3 rounded border border-[#d1c4bd] text-xs font-body-sm resize-none focus:outline-none focus:border-[#1b1c1a]" rows="3" maxlength="250">${escapeHtml(boxConfig.cardMessage)}</textarea>
              </div>

              <button id="add-custom-box-btn-sidebar" class="w-full py-4 bg-[#000000] hover:bg-[#785748] text-white font-label-interactive text-[13px] uppercase tracking-wider rounded transition-colors shadow-md cursor-pointer">
                Reserve Bespoke Box (${formattedPrice})
              </button>
            </div>

          </div>

        </div>

      </div>
    </div>
  `;
}

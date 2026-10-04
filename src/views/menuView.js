import { state } from '../state.js';
import { PRODUCTS } from '../data/products.js';

export let menuFilterState = {
  searchQuery: '',
  category: 'all',
  selectedFlavors: [],
  selectedSize: 'all',
  selectedBudget: 'all',
  dietary: []
};

export function setMenuFilter(updates) {
  Object.assign(menuFilterState, updates);
}

export function resetMenuFilters() {
  menuFilterState = {
    searchQuery: '',
    category: 'all',
    selectedFlavors: [],
    selectedSize: 'all',
    selectedBudget: 'all',
    dietary: []
  };
}

export function renderMenuView() {
  const isBdt = state.currency === 'BDT';

  // Filter products based on state
  const filtered = PRODUCTS.filter(prod => {
    // Search query
    if (menuFilterState.searchQuery) {
      const q = menuFilterState.searchQuery.toLowerCase();
      const matchName = prod.name.toLowerCase().includes(q);
      const matchDesc = prod.description.toLowerCase().includes(q);
      const matchFlavor = prod.flavorNotes.some(f => f.toLowerCase().includes(q));
      if (!matchName && !matchDesc && !matchFlavor) return false;
    }

    // Category
    if (menuFilterState.category !== 'all') {
      if (prod.category !== menuFilterState.category) return false;
    }

    // Flavor notes
    if (menuFilterState.selectedFlavors.length > 0) {
      const hasAnyFlavor = menuFilterState.selectedFlavors.some(f => prod.flavorNotes.includes(f));
      if (!hasAnyFlavor) return false;
    }

    // Portion
    if (menuFilterState.selectedSize !== 'all') {
      if (prod.portion !== menuFilterState.selectedSize) return false;
    }

    // Budget
    if (menuFilterState.selectedBudget === 'under35' && prod.price >= 35) return false;
    if (menuFilterState.selectedBudget === '35to70' && (prod.price < 35 || prod.price > 70)) return false;
    if (menuFilterState.selectedBudget === 'above70' && prod.price <= 70) return false;

    // Dietary
    if (menuFilterState.dietary.length > 0) {
      const matchesAllDietary = menuFilterState.dietary.every(d => prod.dietary.includes(d));
      if (!matchesAllDietary) return false;
    }

    return true;
  });

  return `
    <div class="flex flex-col w-full">
      
      <!-- Seasonal Atelier Release Banner -->
      <section class="w-full bg-[#241913] text-[#ffffff] py-16 px-4 md:px-8 lg:px-16 relative overflow-hidden">
        <div class="absolute inset-0 opacity-20 bg-cover bg-center pointer-events-none mix-blend-overlay" style="background-image: url('https://lh3.googleusercontent.com/aida-public/AB6AXuBP85xJkwN-tH7NCj9Ohif3Wsp5s-G2aphLZli5Spyjlsp9zpVg27ULNodQO3Pvlta7fFSN9RjG8Mfqzu0B0UxtEzJjwaI1LA4XWn3e1hx2l37eQ_DPGl3FapUF73bFd1Iqfi4oybxCcpNJlxftmxm4seQIvJUW0sDyVGcPXdR79B6YWRZrjdrJdWsALgjB1uPzZ70QUG4jcbz0NTM2Icoc41P8Xk2yac6GamUCnjf560U1QCLzrUFELw')"></div>
        <div class="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8 relative z-10">
          <div class="flex flex-col gap-2 max-w-2xl">
            <span class="font-label-uppercase text-[11px] text-[#f3bd7b] uppercase tracking-widest font-semibold">Winter Atelier Release • Batch No. 04</span>
            <h1 class="font-display-hero text-[30px] md:text-[44px] text-white tracking-tight leading-tight">The Hazelnut &amp; Single-Origin Cacao Collection</h1>
            <p class="font-body-lg text-[16px] text-[#d6c3b8] max-w-xl">Hand-layered mascarpone infused with Piedmont hazelnuts, single-origin Venezuelan dark chocolate sablé, and 48–hour cold brew espresso soak.</p>
          </div>
          <div class="flex items-center gap-4">
            <button data-add-id="piedmont-hazelnut" class="bg-[#fcf9f6] text-[#1b1c1a] font-label-interactive text-[14px] px-8 py-3.5 rounded hover:bg-[#eae8e5] transition-colors shadow-md">
              Reserve Winter Batch
            </button>
          </div>
        </div>
      </section>

      <!-- Main Catalog Workspace -->
      <section class="w-full px-4 md:px-8 lg:px-16 py-12 md:py-16">
        <div class="max-w-7xl mx-auto flex flex-col gap-8">
          
          <!-- Search Bar & Category Pills Bar -->
          <div class="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 pb-4">
            <!-- Search input -->
            <div class="relative flex-1 max-w-md">
              <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#80756f] text-[20px]">search</span>
              <input id="catalog-search" value="${menuFilterState.searchQuery}" class="w-full bg-[#f6f3f0] text-[#1b1c1a] font-body-md pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#1b1c1a] transition-all placeholder:text-[#80756f]" placeholder="Search by flavor note, ingredient, or edition..." type="text"/>
            </div>
            
            <!-- Category Pills -->
            <div class="flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-none">
              <button data-cat="all" class="px-5 py-2 rounded-full font-label-interactive text-[13px] whitespace-nowrap transition-all ${menuFilterState.category === 'all' ? 'bg-[#000000] text-white shadow-xs' : 'bg-[#eae8e5] text-[#1b1c1a] hover:bg-[#e5e2df]'}">All Creations</button>
              <button data-cat="tins" class="px-5 py-2 rounded-full font-label-interactive text-[13px] whitespace-nowrap transition-all ${menuFilterState.category === 'tins' ? 'bg-[#000000] text-white shadow-xs' : 'bg-[#eae8e5] text-[#1b1c1a] hover:bg-[#e5e2df]'}">Tiramisu Tins</button>
              <button data-cat="cakes" class="px-5 py-2 rounded-full font-label-interactive text-[13px] whitespace-nowrap transition-all ${menuFilterState.category === 'cakes' ? 'bg-[#000000] text-white shadow-xs' : 'bg-[#eae8e5] text-[#1b1c1a] hover:bg-[#e5e2df]'}">Artisanal Cakes</button>
              <button data-cat="flights" class="px-5 py-2 rounded-full font-label-interactive text-[13px] whitespace-nowrap transition-all ${menuFilterState.category === 'flights' ? 'bg-[#000000] text-white shadow-xs' : 'bg-[#eae8e5] text-[#1b1c1a] hover:bg-[#e5e2df]'}">Gift Boxes &amp; Flights</button>
            </div>
          </div>

          <!-- Main Layout: Sidebar & Product Grid -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            <!-- Filter Sidebar -->
            <aside class="lg:col-span-3 bg-[#f6f3f0] p-6 md:p-8 rounded-xl flex flex-col gap-6 border border-[#eae8e5]">
              <div class="flex items-center justify-between pb-3 border-b border-[#d1c4bd]/40">
                <span class="font-display-hero text-[20px] text-[#1b1c1a]">Filter Craft</span>
                <button id="reset-catalog-filters" class="font-body-sm text-[12px] text-[#785748] hover:underline">Reset All</button>
              </div>

              <!-- Budget Range -->
              <div class="flex flex-col gap-2.5">
                <span class="font-label-uppercase text-[11px] tracking-widest uppercase text-[#4e4540] font-bold">Budget &amp; Tier</span>
                <div class="flex flex-col gap-2 font-body-md text-[14px]">
                  <label class="flex items-center gap-2.5 cursor-pointer text-[#1b1c1a]">
                    <input type="radio" name="budget-filter" value="all" class="accent-[#000000]" ${menuFilterState.selectedBudget === 'all' ? 'checked' : ''}/> All Tiers
                  </label>
                  <label class="flex items-center gap-2.5 cursor-pointer text-[#1b1c1a]">
                    <input type="radio" name="budget-filter" value="under35" class="accent-[#000000]" ${menuFilterState.selectedBudget === 'under35' ? 'checked' : ''}/> Under €35 / ৳1,400 (Single Tins)
                  </label>
                  <label class="flex items-center gap-2.5 cursor-pointer text-[#1b1c1a]">
                    <input type="radio" name="budget-filter" value="35to70" class="accent-[#000000]" ${menuFilterState.selectedBudget === '35to70' ? 'checked' : ''}/> €35 - €70 (Signature Editions)
                  </label>
                  <label class="flex items-center gap-2.5 cursor-pointer text-[#1b1c1a]">
                    <input type="radio" name="budget-filter" value="above70" class="accent-[#000000]" ${menuFilterState.selectedBudget === 'above70' ? 'checked' : ''}/> €70+ (Luxury Flights &amp; Gifting)
                  </label>
                </div>
              </div>

              <!-- Flavor Notes -->
              <div class="flex flex-col gap-2.5">
                <span class="font-label-uppercase text-[11px] tracking-widest uppercase text-[#4e4540] font-bold">Flavor Profile</span>
                <div class="flex flex-wrap gap-1.5">
                  ${['Dark Cacao', 'Piedmont Hazelnut', 'Marsala Wine', 'Vanilla Bean', 'Single-Origin Espresso'].map(fn => {
                    const isSelected = menuFilterState.selectedFlavors.includes(fn);
                    return `
                      <button data-flavor="${fn}" class="px-3 py-1 rounded-full text-[12px] font-medium transition-all ${isSelected ? 'bg-[#000000] text-white border border-[#000000]' : 'bg-[#ffffff] text-[#1b1c1a] border border-[#d1c4bd] hover:border-[#1b1c1a]'}">
                        ${fn}
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>

              <!-- Portion & Size -->
              <div class="flex flex-col gap-2.5">
                <span class="font-label-uppercase text-[11px] tracking-widest uppercase text-[#4e4540] font-bold">Portion &amp; Size</span>
                <div class="flex flex-col gap-2 font-body-md text-[14px]">
                  <label class="flex items-center gap-2.5 cursor-pointer text-[#1b1c1a]">
                    <input type="radio" name="size-filter" value="all" class="accent-[#000000]" ${menuFilterState.selectedSize === 'all' ? 'checked' : ''}/> Any Size
                  </label>
                  <label class="flex items-center gap-2.5 cursor-pointer text-[#1b1c1a]">
                    <input type="radio" name="size-filter" value="individual" class="accent-[#000000]" ${menuFilterState.selectedSize === 'individual' ? 'checked' : ''}/> Individual Tin (250g-300g)
                  </label>
                  <label class="flex items-center gap-2.5 cursor-pointer text-[#1b1c1a]">
                    <input type="radio" name="size-filter" value="shareable" class="accent-[#000000]" ${menuFilterState.selectedSize === 'shareable' ? 'checked' : ''}/> Shareable Tin (500g for 3–4)
                  </label>
                  <label class="flex items-center gap-2.5 cursor-pointer text-[#1b1c1a]">
                    <input type="radio" name="size-filter" value="ceremonial" class="accent-[#000000]" ${menuFilterState.selectedSize === 'ceremonial' ? 'checked' : ''}/> Ceremonial Slab (900g–1.2kg)
                  </label>
                </div>
              </div>

              <!-- Dietary Preferences -->
              <div class="flex flex-col gap-2.5">
                <span class="font-label-uppercase text-[11px] tracking-widest uppercase text-[#4e4540] font-bold">Dietary Craft</span>
                <div class="flex flex-col gap-2 font-body-md text-[14px]">
                  <label class="flex items-center gap-2.5 cursor-pointer text-[#1b1c1a]">
                    <input type="checkbox" data-dietary="decaf" class="accent-[#000000] rounded" ${menuFilterState.dietary.includes('decaf') ? 'checked' : ''}/> Decaf Espresso Soak
                  </label>
                  <label class="flex items-center gap-2.5 cursor-pointer text-[#1b1c1a]">
                    <input type="checkbox" data-dietary="gluten-friendly" class="accent-[#000000] rounded" ${menuFilterState.dietary.includes('gluten-friendly') ? 'checked' : ''}/> Gluten-Friendly Savoiardi
                  </label>
                  <label class="flex items-center gap-2.5 cursor-pointer text-[#1b1c1a]">
                    <input type="checkbox" data-dietary="alcohol-free" class="accent-[#000000] rounded" ${menuFilterState.dietary.includes('alcohol-free') ? 'checked' : ''}/> Alcohol-Free Infusion
                  </label>
                </div>
              </div>
            </aside>

            <!-- Product Grid -->
            <div class="lg:col-span-9">
              ${filtered.length === 0 ? `
                <div class="bg-[#f6f3f0] p-12 rounded-xl text-center flex flex-col items-center gap-4">
                  <span class="material-symbols-outlined text-4xl text-[#80756f]">search_off</span>
                  <h3 class="font-display-hero text-[24px]">No creations match your filter criteria</h3>
                  <p class="font-body-md text-[#4e4540]">Try adjusting your search terms, flavor profile, or resetting the filters.</p>
                  <button id="reset-catalog-filters-empty" class="px-6 py-2.5 bg-[#000000] text-white rounded font-label-interactive text-xs uppercase tracking-wider">Reset All Filters</button>
                </div>
              ` : `
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  ${filtered.map(p => {
                    const isWish = state.wishlist.includes(p.id);
                    const formattedPrice = isBdt ? `৳${p.priceBdt}` : `€${p.price.toFixed(2)}`;

                    let badgeColorClass = 'bg-[#000000] text-white';
                    if (p.badgeType === 'secondary') badgeColorClass = 'bg-[#785748] text-white';
                    if (p.badgeType === 'tertiary') badgeColorClass = 'bg-[#2a1700] text-[#f3bd7b]';

                    return `
                      <div class="flex flex-col bg-[#f6f3f0] rounded-xl overflow-hidden group shadow-xs hover:shadow-xl transition-all duration-300 border border-[#eae8e5]">
                        <div class="relative w-full aspect-[4/5] overflow-hidden bg-[#eae8e5]">
                          <div class="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-500" style="background-image: url('${p.image}')"></div>
                          
                          ${p.badge ? `
                            <span class="absolute top-3 left-3 px-2.5 py-1 rounded ${badgeColorClass} font-label-uppercase text-[10px] uppercase tracking-wider font-bold">
                              ${p.badge}
                            </span>
                          ` : ''}

                          <button data-wishlist-id="${p.id}" aria-label="Add to Wishlist" class="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/85 backdrop-blur-md flex items-center justify-center text-[#1b1c1a] hover:text-[#785748] transition-colors shadow-xs">
                            <span class="material-symbols-outlined text-[18px] ${isWish ? 'text-[#785748]' : ''}">${isWish ? 'favorite' : 'favorite'}</span>
                          </button>
                        </div>

                        <div class="p-5 flex flex-col flex-1 justify-between gap-3">
                          <div class="flex flex-col gap-1">
                            <div class="flex items-center justify-between text-[#4e4540]">
                              <span class="font-label-uppercase text-[11px] tracking-wider uppercase text-[#785748] font-semibold">${p.edition}</span>
                              <div class="flex items-center gap-1 text-[#1b1c1a] text-[13px] font-medium">
                                <span class="material-symbols-outlined text-[15px] text-[#785748]">star</span>
                                <span>${p.rating} (${p.reviews})</span>
                              </div>
                            </div>

                            <h3 class="font-display-hero text-[20px] text-[#1b1c1a] group-hover:text-[#785748] transition-colors leading-snug">
                              ${p.name}
                            </h3>

                            <p class="font-body-sm text-[13px] text-[#4e4540] line-clamp-2 leading-relaxed">
                              ${p.description}
                            </p>
                          </div>

                          <div class="flex items-center justify-between pt-3 border-t border-[#d1c4bd]/30">
                            <span class="font-caption-price text-[16px] text-[#1b1c1a] font-bold">
                              ${formattedPrice} <span class="text-xs text-[#80756f] font-normal">/ ${p.weight}</span>
                            </span>
                            <button data-add-id="${p.id}" class="bg-[#000000] text-[#ffffff] font-label-interactive text-[13px] px-4 py-2 rounded hover:bg-[#785748] transition-colors font-medium">
                              Add to Cart
                            </button>
                          </div>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              `}
            </div>

          </div>
        </div>
      </section>

    </div>
  `;
}

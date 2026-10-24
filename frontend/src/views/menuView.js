import { state, notify } from '../state.js';
import { catalog, loadCatalog } from '../store/catalog.js';
import { formatProductPrice, escapeHtml } from '../utils.js';

export let menuFilterState = {
  searchQuery: '',
  category: 'all',
  selectedFlavors: [],
  selectedSize: 'all',
  selectedBudget: 'all',
  dietary: [],
  sortBy: 'featured',
  filtersOpen: false,
  page: 1
};

let reloadTimer = null;

// Fetch the current page of results; typing in search waits for a short pause
export function refreshCatalog({ debounce = false } = {}) {
  clearTimeout(reloadTimer);
  const run = () => loadCatalog(menuFilterState).then(notify);
  if (debounce) {
    reloadTimer = setTimeout(run, 250);
  } else {
    run();
  }
}

export function setMenuFilter(updates) {
  if (!Object.hasOwn(updates, 'page') && Object.keys(updates).some(key => key !== 'filtersOpen')) {
    menuFilterState.page = 1;
  }
  Object.assign(menuFilterState, updates);
  if (Object.keys(updates).some(key => key !== 'filtersOpen')) {
    refreshCatalog({ debounce: Object.hasOwn(updates, 'searchQuery') });
  }
}

export function resetMenuFilters() {
  menuFilterState = {
    searchQuery: '',
    category: 'all',
    selectedFlavors: [],
    selectedSize: 'all',
    selectedBudget: 'all',
    dietary: [],
    sortBy: 'featured',
    filtersOpen: false,
    page: 1
  };
  refreshCatalog();
}

export function renderMenuView() {
  const isBdt = state.currency === 'BDT';
  const pageSize = 12;
  const { items: paginated, total, pageCount, page: currentPage } = catalog;
  const firstResult = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const lastResult = Math.min(currentPage * pageSize, total);
  const showSkeleton = !catalog.loaded && !catalog.error;

  const featured = catalog.featured.find(product => product.id === 'piedmont-hazelnut') || catalog.featured[0];

  return `
    <div class="flex flex-col w-full">
      
      <!-- Seasonal Feature -->
      ${featured ? `
      <section class="w-full px-4 pt-5 md:px-8 lg:px-16">
        <div class="mx-auto grid max-w-7xl overflow-hidden rounded-xl bg-[#241913] text-white md:grid-cols-[1.05fr_0.95fr]">
          <div class="order-last flex flex-col items-start justify-center gap-5 px-6 py-8 md:order-first md:px-10 md:py-12 lg:px-12">
            <span class="font-label-uppercase text-[11px] text-[#f3bd7b] uppercase tracking-widest font-semibold">Winter Atelier Release • Batch No. 04</span>
            <div class="flex flex-col gap-3">
              <h1 class="font-display-hero text-[30px] leading-tight md:text-[42px]">${featured.name}</h1>
              <p class="max-w-xl font-body-lg text-[15px] leading-relaxed text-[#e4d7cf] md:text-[16px]">${featured.description}</p>
            </div>
            <div class="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-[#e4d7cf]">
              <span class="flex items-center gap-1.5" aria-label="Rated ${featured.rating} out of 5 from ${featured.reviews} reviews">
                <span class="material-symbols-outlined text-[17px] text-[#f3bd7b]" aria-hidden="true">star</span>
                ${featured.rating} (${featured.reviews} reviews)
              </span>
              <span>${featured.weight}</span>
              <span class="font-semibold text-white">${formatProductPrice(featured, state.currency)}</span>
            </div>
            <button data-add-id="${featured.id}" class="min-h-11 rounded bg-[#fcf9f6] px-6 py-3 font-label-interactive text-[13px] text-[#1b1c1a] transition-colors hover:bg-[#fed0bd] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" type="button">
              Add seasonal batch
            </button>
          </div>
          <div class="relative order-first min-h-[220px] overflow-hidden bg-[#4e382d] md:order-last md:min-h-[340px] lg:min-h-[390px]">
            <img src="${featured.image}" alt="${featured.name}" class="absolute inset-0 h-full w-full object-cover" fetchpriority="high" />
            <div class="absolute inset-0 bg-gradient-to-r from-[#241913]/35 via-transparent to-transparent lg:bg-gradient-to-l"></div>
          </div>
        </div>
      </section>
      ` : ''}

      <!-- Main Catalog Workspace -->
      <section class="w-full px-4 py-10 md:px-8 md:py-14 lg:px-16">
        <div class="mx-auto flex max-w-7xl flex-col gap-6">
          <div class="flex flex-col gap-2">
            <span class="font-label-uppercase text-[11px] tracking-widest uppercase text-[#785748] font-semibold">Small batches, made fresh</span>
            <h2 class="font-display-hero text-[28px] leading-tight text-[#1b1c1a] md:text-[34px]">Shop the collection</h2>
            <p class="max-w-2xl font-body-sm text-[14px] leading-relaxed text-[#4e4540]">Find your next favorite by flavor, occasion, or size.</p>
          </div>

          <div class="flex flex-col gap-4 border-b border-[#d1c4bd]/50 pb-5">
            <div class="flex flex-col gap-3 md:flex-row md:items-center">
              <div class="relative min-w-0 flex-1">
                <label class="sr-only" for="catalog-search">Search creations</label>
                <span class="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[20px] text-[#80756f]" aria-hidden="true">search</span>
                <input id="catalog-search" value="${escapeHtml(menuFilterState.searchQuery)}" class="min-h-12 w-full rounded-lg border border-[#d1c4bd] bg-white pl-10 pr-4 font-body-md text-[14px] text-[#1b1c1a] transition-colors placeholder:text-[#80756f] focus:border-[#785748] focus:outline-none focus:ring-2 focus:ring-[#785748]/20" placeholder="Search flavor, ingredient, or name" type="search" autocomplete="off" />
              </div>
              <label class="flex shrink-0 items-center gap-2 font-label-interactive text-[12px] font-semibold text-[#4e4540]" for="catalog-sort">
                Sort by
                <select id="catalog-sort" class="min-h-12 min-w-44 rounded-lg border border-[#d1c4bd] bg-white px-3 text-[13px] text-[#1b1c1a] focus:border-[#785748] focus:outline-none focus:ring-2 focus:ring-[#785748]/20">
                  <option value="featured" ${menuFilterState.sortBy === 'featured' ? 'selected' : ''}>Featured</option>
                  <option value="price-asc" ${menuFilterState.sortBy === 'price-asc' ? 'selected' : ''}>Price: low to high</option>
                  <option value="price-desc" ${menuFilterState.sortBy === 'price-desc' ? 'selected' : ''}>Price: high to low</option>
                  <option value="rating" ${menuFilterState.sortBy === 'rating' ? 'selected' : ''}>Top rated</option>
                </select>
              </label>
            </div>

            <nav class="flex flex-wrap gap-2" aria-label="Product categories">
              ${[
                ['all', 'All creations'],
                ['tins', 'Tiramisu tins'],
                ['cakes', 'Artisanal cakes'],
                ['flights', 'Gift boxes & flights']
              ].map(([category, label]) => `
                <button data-cat="${category}" aria-pressed="${menuFilterState.category === category}" class="min-h-11 rounded-full border px-4 py-2 font-label-interactive text-[12px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#785748] ${menuFilterState.category === category ? 'border-[#241913] bg-[#241913] text-white' : 'border-[#d1c4bd] bg-transparent text-[#4e4540] hover:border-[#785748] hover:bg-[#f6f3f0]'}" type="button">${label}</button>
              `).join('')}
            </nav>
          </div>

          <!-- Catalog Filters -->
          <details id="catalog-filter-panel" class="group rounded-lg border border-[#eae8e5] bg-[#f6f3f0]" ${menuFilterState.filtersOpen ? 'open' : ''}>
            <summary class="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#785748] [&::-webkit-details-marker]:hidden">
              <span class="flex items-center gap-2 font-label-interactive text-[13px] font-semibold text-[#1b1c1a]">
                <span class="material-symbols-outlined text-[19px] text-[#785748]" aria-hidden="true">tune</span>
                Refine results
                <span class="text-[12px] font-normal text-[#80756f]">${menuFilterState.selectedFlavors.length + (menuFilterState.selectedSize !== 'all' ? 1 : 0) + (menuFilterState.selectedBudget !== 'all' ? 1 : 0) + menuFilterState.dietary.length} active</span>
              </span>
              <span class="flex items-center gap-3 text-[12px] font-semibold text-[#785748]">
                <span class="material-symbols-outlined transition-transform group-open:rotate-180" aria-hidden="true">expand_more</span>
              </span>
            </summary>
            <div class="grid gap-5 border-t border-[#d1c4bd]/50 px-4 py-5 sm:grid-cols-2 lg:grid-cols-4">
              <button id="reset-catalog-filters" class="min-h-10 justify-self-start text-left text-[12px] font-semibold text-[#785748] underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#785748] sm:col-span-2 lg:col-span-4" type="button">Reset filters</button>

              <!-- Budget Range -->
              <fieldset class="flex flex-col gap-2.5">
                <legend class="font-label-uppercase text-[11px] tracking-widest uppercase text-[#4e4540] font-bold">Budget</legend>
                <div class="mt-1 flex flex-col gap-2 font-body-md text-[13px]">
                  <label class="flex min-h-8 cursor-pointer items-center gap-2.5 text-[#1b1c1a]">
                    <input type="radio" name="budget-filter" value="all" class="accent-[#241913]" ${menuFilterState.selectedBudget === 'all' ? 'checked' : ''}/> Any price
                  </label>
                  <label class="flex min-h-8 cursor-pointer items-center gap-2.5 text-[#1b1c1a]">
                    <input type="radio" name="budget-filter" value="under1400" class="accent-[#241913]" ${menuFilterState.selectedBudget === 'under1400' ? 'checked' : ''}/> Under ${isBdt ? '৳1,400' : '$32'}
                  </label>
                  <label class="flex min-h-8 cursor-pointer items-center gap-2.5 text-[#1b1c1a]">
                    <input type="radio" name="budget-filter" value="1400to2800" class="accent-[#241913]" ${menuFilterState.selectedBudget === '1400to2800' ? 'checked' : ''}/> ${isBdt ? '৳1,400–৳2,800' : '$32–$63'}
                  </label>
                  <label class="flex min-h-8 cursor-pointer items-center gap-2.5 text-[#1b1c1a]">
                    <input type="radio" name="budget-filter" value="over2800" class="accent-[#241913]" ${menuFilterState.selectedBudget === 'over2800' ? 'checked' : ''}/> Over ${isBdt ? '৳2,800' : '$63'}
                  </label>
                </div>
              </fieldset>

              <!-- Flavor Notes -->
              <fieldset class="flex flex-col gap-2.5">
                <legend class="font-label-uppercase text-[11px] tracking-widest uppercase text-[#4e4540] font-bold">Flavor profile</legend>
                <div class="flex flex-wrap gap-1.5">
                  ${['Dark Cacao', 'Piedmont Hazelnut', 'Marsala Wine', 'Vanilla Bean', 'Single-Origin Espresso'].map(fn => {
                    const isSelected = menuFilterState.selectedFlavors.includes(fn);
                    return `
                      <button data-flavor="${fn}" aria-pressed="${isSelected}" class="min-h-9 rounded-full border px-3 py-1 text-[11px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#785748] ${isSelected ? 'border-[#241913] bg-[#241913] text-white' : 'border-[#d1c4bd] bg-white text-[#1b1c1a] hover:border-[#785748]'}" type="button">
                        ${fn}
                      </button>
                    `;
                  }).join('')}
                </div>
              </fieldset>

              <!-- Portion & Size -->
              <fieldset class="flex flex-col gap-2.5">
                <legend class="font-label-uppercase text-[11px] tracking-widest uppercase text-[#4e4540] font-bold">Portion</legend>
                <div class="mt-1 flex flex-col gap-2 font-body-md text-[13px]">
                  <label class="flex min-h-8 cursor-pointer items-center gap-2.5 text-[#1b1c1a]">
                    <input type="radio" name="size-filter" value="all" class="accent-[#241913]" ${menuFilterState.selectedSize === 'all' ? 'checked' : ''}/> Any size
                  </label>
                  <label class="flex min-h-8 cursor-pointer items-center gap-2.5 text-[#1b1c1a]">
                    <input type="radio" name="size-filter" value="individual" class="accent-[#241913]" ${menuFilterState.selectedSize === 'individual' ? 'checked' : ''}/> Individual
                  </label>
                  <label class="flex min-h-8 cursor-pointer items-center gap-2.5 text-[#1b1c1a]">
                    <input type="radio" name="size-filter" value="shareable" class="accent-[#241913]" ${menuFilterState.selectedSize === 'shareable' ? 'checked' : ''}/> Shareable
                  </label>
                  <label class="flex min-h-8 cursor-pointer items-center gap-2.5 text-[#1b1c1a]">
                    <input type="radio" name="size-filter" value="ceremonial" class="accent-[#241913]" ${menuFilterState.selectedSize === 'ceremonial' ? 'checked' : ''}/> Celebration size
                  </label>
                </div>
              </fieldset>

              <!-- Dietary Preferences -->
              <fieldset class="flex flex-col gap-2.5">
                <legend class="font-label-uppercase text-[11px] tracking-widest uppercase text-[#4e4540] font-bold">Dietary</legend>
                <div class="mt-1 flex flex-col gap-2 font-body-md text-[13px]">
                  <label class="flex min-h-8 cursor-pointer items-center gap-2.5 text-[#1b1c1a]">
                    <input type="checkbox" data-dietary="decaf" class="rounded accent-[#241913]" ${menuFilterState.dietary.includes('decaf') ? 'checked' : ''}/> Decaf
                  </label>
                  <label class="flex min-h-8 cursor-pointer items-center gap-2.5 text-[#1b1c1a]">
                    <input type="checkbox" data-dietary="gluten-friendly" class="rounded accent-[#241913]" ${menuFilterState.dietary.includes('gluten-friendly') ? 'checked' : ''}/> Gluten-friendly
                  </label>
                  <label class="flex min-h-8 cursor-pointer items-center gap-2.5 text-[#1b1c1a]">
                    <input type="checkbox" data-dietary="alcohol-free" class="rounded accent-[#241913]" ${menuFilterState.dietary.includes('alcohol-free') ? 'checked' : ''}/> Alcohol-free
                  </label>
                </div>
              </fieldset>
            </div>
          </details>

          <div id="catalog-results" class="scroll-mt-24 flex flex-col gap-4">
            <div class="flex items-center justify-between gap-3">
              <p class="font-body-sm text-[13px] text-[#4e4540]" aria-live="polite">${showSkeleton ? 'Loading creations…' : total ? `Showing ${firstResult}–${lastResult} of ${total} ${total === 1 ? 'creation' : 'creations'}` : 'No creations'}</p>
              ${catalog.loading && !showSkeleton ? '<span class="font-body-sm text-[12px] text-[#80756f]">Updating…</span>' : ''}
            </div>
              ${catalog.error ? `
                <div class="rounded-xl border border-[#eae8e5] bg-[#f6f3f0] px-6 py-10 text-center font-body-sm text-[14px] text-[#4e4540]" role="alert">
                  ${escapeHtml(catalog.error)}
                </div>
              ` : showSkeleton ? `
                <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
                  ${Array.from({ length: 6 }).map(() => '<div class="h-96 animate-pulse rounded-lg bg-[#f0edea]"></div>').join('')}
                </div>
              ` : total === 0 ? `
                <div class="flex flex-col items-center gap-4 rounded-xl border border-[#eae8e5] bg-[#f6f3f0] px-6 py-12 text-center md:py-16">
                  <span class="material-symbols-outlined text-4xl text-[#785748]" aria-hidden="true">search_off</span>
                  <h3 class="font-display-hero text-[24px] text-[#1b1c1a]">No creations found</h3>
                  <p class="max-w-md font-body-sm text-[14px] leading-relaxed text-[#4e4540]">Try another search or clear your filters to see the full collection.</p>
                  <button id="reset-catalog-filters-empty" class="min-h-11 rounded bg-[#241913] px-6 py-2.5 font-label-interactive text-xs uppercase tracking-wider text-white transition-colors hover:bg-[#785748] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#785748]" type="button">Clear all filters</button>
                </div>
              ` : `
                <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  ${paginated.map(p => {
                    const isWish = state.wishlist.some(w => w.id === p.id);
                    const formattedPrice = formatProductPrice(p, state.currency);

                    let badgeColorClass = 'bg-[#000000] text-white';
                    if (p.badgeType === 'secondary') badgeColorClass = 'bg-[#785748] text-white';
                    if (p.badgeType === 'tertiary') badgeColorClass = 'bg-[#2a1700] text-[#f3bd7b]';

                    return `
                      <article class="group flex min-w-0 flex-col overflow-hidden rounded-lg border border-[#eae8e5] bg-white transition-shadow duration-200 hover:shadow-lg">
                        <div class="relative aspect-[4/3] overflow-hidden bg-[#eae8e5]">
                          <img src="${p.image}" alt="${p.name}" class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" loading="lazy" decoding="async" />

                          ${p.badge ? `
                            <span class="absolute left-3 top-3 rounded px-2.5 py-1 ${badgeColorClass} font-label-uppercase text-[10px] uppercase tracking-wider font-bold">
                              ${p.badge}
                            </span>
                          ` : ''}

                          <button data-wishlist-id="${p.id}" aria-label="${isWish ? 'Remove from' : 'Add to'} wishlist: ${p.name}" aria-pressed="${isWish}" class="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-[#1b1c1a] shadow-sm transition-colors hover:text-[#785748] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#785748]">
                            <span class="material-symbols-outlined text-[20px] ${isWish ? 'text-[#785748]' : ''}" aria-hidden="true">${isWish ? 'favorite' : 'favorite_border'}</span>
                          </button>
                        </div>

                        <div class="flex flex-1 flex-col gap-4 p-4 md:p-5">
                          <div class="flex flex-1 flex-col gap-2">
                            <div class="flex items-start justify-between gap-2">
                              <span class="font-label-uppercase text-[10px] font-semibold uppercase tracking-wider text-[#785748]">${p.edition}</span>
                              <span class="flex shrink-0 items-center gap-1 text-[12px] font-medium text-[#1b1c1a]" aria-label="Rated ${p.rating} out of 5 from ${p.reviews} reviews">
                                <span class="material-symbols-outlined text-[15px] text-[#785748]" aria-hidden="true">star</span>
                                ${p.rating} <span class="text-[#80756f]">(${p.reviews})</span>
                              </span>
                            </div>

                            <h3 class="font-display-hero text-[20px] leading-snug text-[#1b1c1a] transition-colors group-hover:text-[#785748]">
                              ${p.name}
                            </h3>

                            <p class="line-clamp-2 font-body-sm text-[13px] leading-relaxed text-[#4e4540]">
                              ${p.description}
                            </p>
                            <div class="mt-1 flex flex-wrap gap-1.5" aria-label="Flavor notes">
                              ${p.flavorNotes.slice(0, 3).map(note => `<span class="rounded bg-[#f6f3f0] px-2 py-1 text-[10px] font-medium text-[#4e4540]">${note}</span>`).join('')}
                            </div>
                          </div>

                          <div class="flex flex-wrap items-end justify-between gap-3 border-t border-[#d1c4bd]/40 pt-3">
                            <div class="flex flex-col gap-0.5">
                              <span class="font-caption-price text-[18px] font-bold tabular-nums text-[#1b1c1a]">${formattedPrice}</span>
                              <span class="font-body-sm text-[11px] text-[#80756f]">${p.weight}</span>
                            </div>
                            <button data-add-id="${p.id}" class="min-h-11 flex-1 rounded bg-[#241913] px-4 py-2 font-label-interactive text-[12px] font-semibold text-white transition-colors hover:bg-[#785748] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#785748] sm:flex-none" type="button">
                              Add to Cart
                            </button>
                          </div>
                        </div>
                      </article>
                    `;
                  }).join('')}
                </div>
              `}
              ${pageCount > 1 ? `
                <nav class="flex flex-wrap items-center justify-center gap-2 pt-3" aria-label="Catalog pages">
                  <button data-page="${currentPage - 1}" aria-label="Previous page" ${currentPage === 1 ? 'disabled' : ''} class="flex min-h-11 items-center gap-1 rounded border border-[#d1c4bd] px-3 text-[13px] font-medium text-[#4e4540] transition-colors hover:border-[#785748] hover:text-[#1b1c1a] disabled:cursor-not-allowed disabled:opacity-40" type="button">
                    <span class="material-symbols-outlined text-[18px]" aria-hidden="true">chevron_left</span>Previous
                  </button>
                  ${Array.from({ length: pageCount }, (_, index) => index + 1).map(page => `
                    <button data-page="${page}" aria-label="Page ${page}" ${page === currentPage ? 'aria-current="page"' : ''} class="min-h-11 min-w-11 rounded border px-3 text-[13px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#785748] ${page === currentPage ? 'border-[#241913] bg-[#241913] text-white' : 'border-[#d1c4bd] text-[#4e4540] hover:border-[#785748] hover:text-[#1b1c1a]'}" type="button">${page}</button>
                  `).join('')}
                  <button data-page="${currentPage + 1}" aria-label="Next page" ${currentPage === pageCount ? 'disabled' : ''} class="flex min-h-11 items-center gap-1 rounded border border-[#d1c4bd] px-3 text-[13px] font-medium text-[#4e4540] transition-colors hover:border-[#785748] hover:text-[#1b1c1a] disabled:cursor-not-allowed disabled:opacity-40" type="button">
                    Next<span class="material-symbols-outlined text-[18px]" aria-hidden="true">chevron_right</span>
                  </button>
                </nav>
              ` : ''}
          </div>
        </div>
      </section>

    </div>
  `;
}

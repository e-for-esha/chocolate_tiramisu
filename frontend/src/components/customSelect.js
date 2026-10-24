export const openDropdowns = new Set();

export function toggleCustomDropdown(dropdownId) {
  if (openDropdowns.has(dropdownId)) {
    openDropdowns.delete(dropdownId);
  } else {
    openDropdowns.clear(); // Close any other open dropdown
    openDropdowns.add(dropdownId);
  }
}

export function closeAllCustomDropdowns() {
  openDropdowns.clear();
}

/**
 * Renders a bespoke editorial custom select element (pure HTML & CSS).
 * @param {Object} config
 * @param {string} config.id - Unique ID
 * @param {string} config.selectedValue - Currently selected value
 * @param {Array<{value: string, label?: string, subtext?: string, disabled?: boolean}>} config.options
 * @param {string} [config.extraClass] - Extra classes
 * @param {string} [config.placeholder] - Placeholder text
 */
export function renderCustomSelect({ id, selectedValue, options, extraClass = '', placeholder = 'Select an option' }) {
  const isOpen = openDropdowns.has(id);
  const selectedOption = options.find(o => o.value === selectedValue) || options[0];
  const displayLabel = selectedOption ? (selectedOption.label || selectedOption.value) : placeholder;

  return `
    <div class="custom-select-container relative w-full ${extraClass}" data-select-id="${id}">
      <!-- Trigger Button -->
      <button 
        type="button"
        data-custom-select-trigger="${id}"
        class="w-full bg-white border ${isOpen ? 'border-[#1b1c1a] ring-1 ring-[#1b1c1a]' : 'border-[#d1c4bd] hover:border-[#1b1c1a]'} px-4 py-2.5 rounded text-left flex items-center justify-between text-[#1b1c1a] font-body-md text-[14px] shadow-xs transition-all cursor-pointer focus:outline-none"
      >
        <span class="truncate pr-2 font-medium">${displayLabel}</span>
        <span class="material-symbols-outlined text-[20px] text-[#785748] transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}">
          keyboard_arrow_down
        </span>
      </button>

      <!-- Dropdown Menu -->
      ${isOpen ? `
        <div class="custom-select-menu absolute top-full left-0 mt-1.5 w-full z-50 bg-[#ffffff] rounded-xl shadow-xl border border-[#eae8e5] py-1.5 overflow-hidden animate-in fade-in-50 zoom-in-95 duration-150">
          <div class="max-h-60 overflow-y-auto">
            ${options.map(opt => {
              const isSelected = opt.value === selectedValue;
              const label = opt.label || opt.value;
              if (opt.disabled) {
                return `
                  <div class="px-4 py-2.5 text-[13px] md:text-[14px] flex flex-col cursor-not-allowed text-[#b0a69f]" aria-disabled="true">
                    <span>${label}</span>
                    ${opt.subtext ? `<span class="text-[11px]">${opt.subtext}</span>` : ''}
                  </div>
                `;
              }
              return `
                <div 
                  data-custom-select-option="${id}"
                  data-option-value="${opt.value.replace(/"/g, '&quot;')}"
                  class="px-4 py-2.5 text-[13px] md:text-[14px] cursor-pointer transition-colors flex items-center justify-between ${isSelected ? 'bg-[#f0edea] text-[#1b1c1a] font-semibold' : 'text-[#4e4540] hover:bg-[#f6f3f0] hover:text-[#1b1c1a]'}"
                >
                  <div class="flex flex-col">
                    <span>${label}</span>
                    ${opt.subtext ? `<span class="text-[11px] text-[#80756f]">${opt.subtext}</span>` : ''}
                  </div>
                  ${isSelected ? `
                    <span class="material-symbols-outlined text-[18px] text-[#785748]">check</span>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}
    </div>
  `;
}

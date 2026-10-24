import { state } from '../state.js';

const WORDMARK = ['E', 's', 'h', 'a'];

const STATUS_LINES = [
  'Milanese Morning Batch',
  'Espresso-Soaked Layers',
  'Velvet Mascarpone',
  'Cold-Chain Dispatch',
  'Hand-Tied Daily'
];

const STATUS_CYCLE_S = 5;

let rafId = null;

export function renderPreloader() {
  if (!state.pageLoading) return '';

  return `
    <div id="app-preloader" role="status" class="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#fcf9f6] px-6">
      <span class="sr-only">Loading</span>

      <div aria-hidden="true" class="flex w-full max-w-[280px] flex-col items-center gap-5 sm:gap-7">

        <!-- Atelier Lockup -->
        <span class="animate-preloader-rise flex items-center gap-2.5 font-label-uppercase text-[10px] tracking-[0.3em] uppercase text-[#785748] sm:text-[11px] sm:tracking-[0.32em]">
          <span class="h-1.5 w-1.5 rounded-full bg-[#785748] animate-preloader-pulse"></span>
          Atelier
        </span>

        <!-- Wordmark -->
        <div class="flex items-end overflow-hidden">
          ${WORDMARK.map((letter, i) => `
            <span class="animate-preloader-rise font-display-hero text-[34px] leading-none tracking-[0.01em] text-[#241913] sm:text-[44px]" style="animation-delay:${140 + i * 70}ms">${letter}</span>
          `).join('')}
        </div>

        <!-- Progress Rule -->
        <div class="flex w-full items-center gap-3">
          <div class="h-px flex-1 overflow-hidden bg-[#e5e2df]">
            <div class="h-full w-full origin-left bg-[#f3bd7b] animate-preloader-bar" style="animation-duration:${state.pageLoadDuration}ms"></div>
          </div>
          <span id="preloader-count" class="w-7 text-right font-mono text-[12px] tabular-nums text-[#785748]">00</span>
        </div>

        <!-- Cycling Status -->
        <div class="relative h-5 w-full overflow-hidden text-center">
          ${STATUS_LINES.map((line, i) => `
            <span class="animate-preloader-cycle absolute inset-x-0 whitespace-nowrap font-body-sm text-[11px] text-[#80756f] sm:text-[13px]" style="animation-delay:${i * (STATUS_CYCLE_S / STATUS_LINES.length)}s">${line}</span>
          `).join('')}
        </div>

      </div>
    </div>
  `;
}

export function syncPreloaderProgress() {
  if (!state.pageLoading) {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    return;
  }

  if (rafId) return;

  const tick = () => {
    const counter = document.getElementById('preloader-count');
    if (!counter) {
      rafId = null;
      return;
    }
    const elapsed = performance.now() - state.pageLoadStartedAt;
    const percent = Math.min(99, Math.round((elapsed / state.pageLoadDuration) * 100));
    counter.textContent = String(percent).padStart(2, '0');
    rafId = requestAnimationFrame(tick);
  };

  rafId = requestAnimationFrame(tick);
}
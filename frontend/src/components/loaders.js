// Loading indicators for anything waiting on the API.

// Small spinning ring in the current text colour
export function spinner(size = 16) {
  return `<span class="inline-block shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent" style="width:${size}px;height:${size}px" aria-hidden="true"></span>`;
}

// A grey placeholder bar that pulses while the real content loads
export function skeleton(classes) {
  return `<span class="block animate-pulse rounded bg-[#e5e2df] motion-reduce:animate-none ${classes}" aria-hidden="true"></span>`;
}

// Disable a control while its request runs; buttons also get a spinner and a busy label.
// Works on the live DOM, so nothing is re-rendered and typed values stay put.
export function markBusy(control, label) {
  if (!control) return;
  control.disabled = true;
  control.setAttribute('aria-busy', 'true');
  if (control.tagName === 'BUTTON' && label) {
    control.innerHTML = `${spinner(14)}<span>${label}</span>`;
  }
}

// markBusy for the length of a promise, then restore the control if it is still on the page
export async function whileBusy(control, label, promise) {
  const original = control?.innerHTML;
  markBusy(control, label);
  try {
    return await promise;
  } finally {
    if (control?.isConnected) {
      control.disabled = false;
      control.removeAttribute('aria-busy');
      if (control.tagName === 'BUTTON' && label) control.innerHTML = original;
    }
  }
}

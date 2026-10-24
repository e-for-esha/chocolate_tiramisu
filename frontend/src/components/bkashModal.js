// Simulated bKash checkout: wallet number -> OTP -> PIN, within 120 seconds.
// Nothing leaves the browser and no real money moves.
import { escapeHtml } from '../utils.js';

export const BKASH_TIMEOUT_S = 120;
// Demo wallet that always fails, so the failure path can be shown
export const BKASH_FAIL_WALLET = '01700000000';

const WALLET_PATTERN = /^01[3-9]\d{8}$/;
const PIN_PATTERN = /^\d{5}$/;

let session = null; // { step, wallet, otp, otpInput, pin, error, amountLabel, expiresAt }
let countdownTimer = null;

export function isBkashOpen() {
  return session !== null;
}

export function openBkash(amountLabel) {
  session = {
    step: 'wallet',
    wallet: '',
    otp: '',
    otpInput: '',
    error: '',
    amountLabel,
    expiresAt: Date.now() + BKASH_TIMEOUT_S * 1000
  };
}

export function closeBkash() {
  session = null;
  clearInterval(countdownTimer);
  countdownTimer = null;
}

function secondsLeft() {
  return Math.max(0, Math.ceil((session.expiresAt - Date.now()) / 1000));
}

function formatSeconds(total) {
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

function generateTrxId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return 'TRX' + Array.from({ length: 10 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

function stepBody() {
  const inputClass = 'w-full rounded-lg border border-[#d1c4bd] bg-white px-4 py-3 text-center font-body-md text-[18px] tracking-[0.3em] text-[#1b1c1a] outline-none focus:border-[#e2136e]';
  const error = session.error
    ? `<p class="field-error font-body-sm text-[12px]" role="alert">${escapeHtml(session.error)}</p>`
    : '';

  if (session.step === 'wallet') {
    return `
      <label for="bkash-input" class="font-label-interactive text-[13px] text-[#4e4540]">Your bKash account number</label>
      <input id="bkash-input" class="${inputClass}" inputmode="numeric" autocomplete="off" maxlength="11" placeholder="01XXXXXXXXX" value="${escapeHtml(session.wallet)}"/>
      ${error}
      <p class="font-body-sm text-[11px] text-[#80756f]">Demo: any valid number succeeds; ${BKASH_FAIL_WALLET} always fails with insufficient balance.</p>
    `;
  }
  if (session.step === 'otp') {
    return `
      <label for="bkash-input" class="font-label-interactive text-[13px] text-[#4e4540]">Verification code sent to ${escapeHtml(session.wallet)}</label>
      <input id="bkash-input" class="${inputClass}" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="••••••" value="${escapeHtml(session.otpInput)}"/>
      ${error}
      <p class="font-body-sm text-[11px] text-[#80756f]">Demo code (simulated SMS): <span class="font-mono font-bold text-[#1b1c1a]">${session.otp}</span></p>
    `;
  }
  if (session.step === 'pin') {
    return `
      <label for="bkash-input" class="font-label-interactive text-[13px] text-[#4e4540]">Enter your 5-digit bKash PIN</label>
      <input id="bkash-input" type="password" class="${inputClass}" inputmode="numeric" autocomplete="off" maxlength="5" placeholder="•••••"/>
      ${error}
      <p class="font-body-sm text-[11px] text-[#80756f]">Demo: any 5 digits. The PIN is never stored.</p>
    `;
  }
  // failed
  return `
    <div class="flex flex-col items-center gap-2 py-2 text-center">
      <span class="material-symbols-outlined text-[40px] text-[#ba1a1a]">error</span>
      <p class="font-body-md text-[14px] text-[#1b1c1a]">${escapeHtml(session.error)}</p>
      <p class="font-body-sm text-[12px] text-[#80756f]">Your order was not placed. You can try again.</p>
    </div>
  `;
}

export function renderBkashModal() {
  if (!session) return '';
  const failed = session.step === 'failed';
  const confirmLabel = session.step === 'pin' ? 'Confirm payment' : 'Continue';

  return `
    <div class="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs" role="dialog" aria-modal="true" aria-labelledby="bkash-title">
      <div class="w-full max-w-sm overflow-hidden rounded-2xl bg-[#fcf9f6] shadow-2xl">
        <div class="flex items-center justify-between bg-[#e2136e] px-5 py-4 text-white">
          <div class="flex flex-col">
            <span id="bkash-title" class="font-label-interactive text-[16px] font-bold">bKash Payment</span>
            <span class="font-body-sm text-[11px] opacity-90">Simulated checkout • Chocolate Tiramisu by Esha</span>
          </div>
          <span class="font-display-hero text-[20px] font-bold">${session.amountLabel}</span>
        </div>
        <form id="bkash-form" class="flex flex-col gap-3 p-5" novalidate>
          ${stepBody()}
          ${failed ? '' : `
            <div class="flex items-center justify-between font-body-sm text-[12px] text-[#4e4540]">
              <span>Time remaining</span>
              <span id="bkash-countdown" class="font-mono font-semibold text-[#1b1c1a]">${formatSeconds(secondsLeft())}</span>
            </div>
          `}
          <div class="mt-1 flex gap-3">
            <button type="button" id="bkash-cancel" class="flex-1 rounded border border-[#d1c4bd] bg-white py-3 font-label-interactive text-[13px] uppercase tracking-wider text-[#1b1c1a] hover:bg-[#eae8e5]">${failed ? 'Close' : 'Cancel'}</button>
            ${failed ? '' : `<button type="submit" class="flex-1 rounded bg-[#e2136e] py-3 font-label-interactive text-[13px] uppercase tracking-wider text-white hover:bg-[#b80f59]">${confirmLabel}</button>`}
          </div>
        </form>
      </div>
    </div>
  `;
}

// Wire the modal after each render. onPaid({ wallet, trxId }) finishes the order.
export function bindBkashModal({ rerender, onPaid }) {
  if (!session) return;

  const input = document.getElementById('bkash-input');
  input?.focus();
  input?.addEventListener('input', () => {
    input.value = input.value.replace(/\D/g, '');
    if (session.step === 'wallet') session.wallet = input.value;
    if (session.step === 'otp') session.otpInput = input.value;
  });

  document.getElementById('bkash-cancel')?.addEventListener('click', () => {
    closeBkash();
    rerender();
  });

  document.getElementById('bkash-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (secondsLeft() === 0) return;
    session.error = '';

    if (session.step === 'wallet') {
      if (!WALLET_PATTERN.test(session.wallet)) {
        session.error = 'Enter an 11-digit bKash number starting with 01.';
      } else {
        session.otp = String(Math.floor(100000 + Math.random() * 900000));
        session.step = 'otp';
      }
    } else if (session.step === 'otp') {
      if (session.otpInput !== session.otp) {
        session.error = 'The verification code is incorrect.';
      } else {
        session.step = 'pin';
      }
    } else if (session.step === 'pin') {
      if (!PIN_PATTERN.test(input?.value || '')) {
        session.error = 'The PIN must be 5 digits.';
      } else if (session.wallet === BKASH_FAIL_WALLET) {
        session.step = 'failed';
        session.error = 'Insufficient balance in this bKash account.';
      } else {
        const result = { wallet: session.wallet, trxId: generateTrxId() };
        closeBkash();
        onPaid(result);
        return;
      }
    }
    rerender();
  });

  // Tick the visible countdown without re-rendering the whole page
  if (session.step !== 'failed' && !countdownTimer) {
    countdownTimer = setInterval(() => {
      if (!session) return;
      const left = secondsLeft();
      const el = document.getElementById('bkash-countdown');
      if (el) el.textContent = formatSeconds(left);
      if (left === 0) {
        clearInterval(countdownTimer);
        countdownTimer = null;
        session.step = 'failed';
        session.error = 'The payment session expired after 120 seconds.';
        rerender();
      }
    }, 1000);
  }
  if (session.step === 'failed') {
    clearInterval(countdownTimer);
    countdownTimer = null;
  }
}

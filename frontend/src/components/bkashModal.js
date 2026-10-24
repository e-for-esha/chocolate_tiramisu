// Simulated bKash checkout driven by the API: wallet number -> OTP -> PIN within 120 seconds.
// No real bKash account is involved and no money moves.
import { api } from '../api.js';
import { escapeHtml } from '../utils.js';
import { state } from '../state.js';

// Demo wallet that always fails (the backend decides; this is only shown as a hint)
export const BKASH_FAIL_WALLET = '01700000000';

let session = null; // { payment, order, wallet, otpInput, demoOtp, error, busy, deadline }
let countdownTimer = null;

export function isBkashOpen() {
  return session !== null;
}

export function openBkash(payment, order) {
  session = {
    payment,
    order,
    wallet: '',
    otpInput: '',
    demoOtp: '',
    error: '',
    busy: false,
    deadline: Date.now() + payment.secondsLeft * 1000
  };
}

function closeBkash() {
  session = null;
  clearInterval(countdownTimer);
  countdownTimer = null;
}

function secondsLeft() {
  return Math.max(0, Math.ceil((session.deadline - Date.now()) / 1000));
}

function formatSeconds(total) {
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

function amountLabel() {
  const totals = session.order.totals;
  return state.currency === 'BDT' ? `৳${totals.totalBdt.toLocaleString()}` : `$${totals.totalUsd.toFixed(2)}`;
}

function stepBody() {
  const inputClass = 'w-full rounded-lg border border-[#d1c4bd] bg-white px-4 py-3 text-center font-body-md text-[18px] tracking-[0.3em] text-[#1b1c1a] outline-none focus:border-[#e2136e]';
  const step = session.payment.step;
  const error = session.error
    ? `<p class="field-error font-body-sm text-[12px]" role="alert">${escapeHtml(session.error)}</p>`
    : '';

  if (step === 'wallet') {
    return `
      <label for="bkash-input" class="font-label-interactive text-[13px] text-[#4e4540]">Your bKash account number</label>
      <input id="bkash-input" class="${inputClass}" inputmode="numeric" autocomplete="off" maxlength="11" placeholder="01XXXXXXXXX" value="${escapeHtml(session.wallet)}"/>
      ${error}
      <p class="font-body-sm text-[11px] text-[#80756f]">Demo: any valid number succeeds; ${BKASH_FAIL_WALLET} always fails with insufficient balance.</p>
    `;
  }
  if (step === 'otp') {
    return `
      <label for="bkash-input" class="font-label-interactive text-[13px] text-[#4e4540]">Verification code sent to ${escapeHtml(session.payment.walletMasked)}</label>
      <input id="bkash-input" class="${inputClass}" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="••••••" value="${escapeHtml(session.otpInput)}"/>
      ${error}
      ${session.demoOtp ? `<p class="font-body-sm text-[11px] text-[#80756f]">Demo code (simulated SMS): <span class="font-mono font-bold text-[#1b1c1a]">${escapeHtml(session.demoOtp)}</span></p>` : ''}
    `;
  }
  if (step === 'pin') {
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
      <p class="font-body-md text-[14px] text-[#1b1c1a]">${escapeHtml(session.payment.failureReason || session.error || 'The payment did not go through.')}</p>
      <p class="font-body-sm text-[12px] text-[#80756f]">Your order was not confirmed and your tray is unchanged. You can try again.</p>
    </div>
  `;
}

export function renderBkashModal() {
  if (!session) return '';
  const failed = session.payment.step === 'failed';
  const confirmLabel = session.payment.step === 'pin' ? 'Confirm payment' : 'Continue';

  return `
    <div class="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs" role="dialog" aria-modal="true" aria-labelledby="bkash-title">
      <div class="w-full max-w-sm overflow-hidden rounded-2xl bg-[#fcf9f6] shadow-2xl">
        <div class="flex items-center justify-between bg-[#e2136e] px-5 py-4 text-white">
          <div class="flex flex-col">
            <span id="bkash-title" class="font-label-interactive text-[16px] font-bold">bKash Payment</span>
            <span class="font-body-sm text-[11px] opacity-90">Simulated checkout • Order ${escapeHtml(session.order.number)}</span>
          </div>
          <span class="font-display-hero text-[20px] font-bold">${amountLabel()}</span>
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
            ${failed ? '' : `<button type="submit" ${session.busy ? 'disabled' : ''} class="flex-1 rounded bg-[#e2136e] py-3 font-label-interactive text-[13px] uppercase tracking-wider text-white hover:bg-[#b80f59] disabled:opacity-60">${session.busy ? 'Please wait…' : confirmLabel}</button>`}
          </div>
        </form>
      </div>
    </div>
  `;
}

// Send one step to the API and take the payment state it returns
async function submitStep(path, body, rerender, onPaid) {
  const current = session;
  current.busy = true;
  current.error = '';
  rerender();
  try {
    const data = await api.post(`/payments/${current.payment.id}/${path}`, body);
    if (session !== current) return; // closed meanwhile
    current.payment = data.payment;
    current.order = data.order;
    if (data.demoOtp) current.demoOtp = data.demoOtp;
    if (data.payment.step === 'paid') {
      closeBkash();
      onPaid(data.order);
      return;
    }
  } catch (err) {
    if (session !== current) return;
    current.error = err.fields?.wallet || err.fields?.value || err.message;
    // Expired, too many attempts, or otherwise over: show the failure screen
    if (err.code === 'payment_failed' || err.status === 409) current.payment = { ...current.payment, step: 'failed', failureReason: err.message };
  }
  current.busy = false;
  rerender();
}

// Wire the modal after each render. onPaid(order) receives the confirmed order.
export function bindBkashModal({ rerender, onPaid }) {
  if (!session) return;

  const input = document.getElementById('bkash-input');
  if (input && !session.busy) input.focus();
  input?.addEventListener('input', () => {
    input.value = input.value.replace(/\D/g, '');
    if (session.payment.step === 'wallet') session.wallet = input.value;
    if (session.payment.step === 'otp') session.otpInput = input.value;
  });

  document.getElementById('bkash-cancel')?.addEventListener('click', () => {
    const { payment } = session;
    closeBkash();
    if (payment.step !== 'failed') api.post(`/payments/${payment.id}/cancel`).catch(() => {});
    rerender();
  });

  document.getElementById('bkash-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (session.busy || secondsLeft() === 0) return;
    const step = session.payment.step;
    if (step === 'wallet') submitStep('wallet', { wallet: session.wallet }, rerender, onPaid);
    if (step === 'otp') submitStep('otp', { otp: session.otpInput }, rerender, onPaid);
    if (step === 'pin') submitStep('confirm', { pin: input?.value || '' }, rerender, onPaid);
  });

  // Tick the visible countdown without re-rendering the page; at zero ask the server
  if (session.payment.step !== 'failed' && !countdownTimer) {
    countdownTimer = setInterval(() => {
      if (!session) return;
      const left = secondsLeft();
      const el = document.getElementById('bkash-countdown');
      if (el) el.textContent = formatSeconds(left);
      if (left === 0) {
        clearInterval(countdownTimer);
        countdownTimer = null;
        const current = session;
        api.get(`/payments/${current.payment.id}`).then((data) => {
          if (session !== current) return;
          current.payment = data.payment.step === 'failed'
            ? data.payment
            : { ...data.payment, step: 'failed', failureReason: 'The payment session expired after 120 seconds.' };
          rerender();
        }).catch(() => {});
      }
    }, 1000);
  }
  if (session.payment.step === 'failed') {
    clearInterval(countdownTimer);
    countdownTimer = null;
  }
}

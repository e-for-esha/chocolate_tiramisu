import { state } from '../state.js';
import { renderCustomSelect } from '../components/customSelect.js';
import { escapeHtml } from '../utils.js';
import { renderTrackingCard, renderOrderRow, isActiveOrder } from '../components/orderViews.js';
import { BD_PHONE_PATTERN } from '../data/delivery.js';
import { delivery } from '../store/delivery.js';
import { skeleton, spinner } from '../components/loaders.js';

export const CITY_OPTIONS = [
  { value: 'Milano (Via Monte Napoleone)', label: 'Milano', subtext: 'Via Monte Napoleone Atelier' },
  { value: 'Roma (Via dei Condotti)', label: 'Roma', subtext: 'Via dei Condotti Atelier' },
  { value: 'London (Mayfair Atelier)', label: 'London', subtext: 'Mayfair Boutique & Salon' }
];

export let selectedCity = 'Milano (Via Monte Napoleone)';

export function setSelectedCity(city) {
  selectedCity = city;
}

export let accountMode = 'signin'; // 'signin' | 'signup' | 'forgot' | 'reset'
export function setAccountMode(mode) {
  accountMode = mode;
  if (mode !== 'forgot') resetLinkSentTo = '';
}

// Member vault tab: 'orders' (tracking + history) or 'profile'
export let accountTab = 'orders';
export function setAccountTab(tab) {
  accountTab = tab;
}

// True while the sign-out request is in flight
export let signingOut = false;
export function setSigningOut(pending) {
  signingOut = pending;
}

// Who just signed out ({ name, email }); shows the signed-out screen until they move on
export let signedOut = null;
export function setSignedOut(who) {
  signedOut = who;
}

// True while a sign-in, sign-up or password request is in flight
export let authPending = false;
export function setAuthPending(pending) {
  authPending = pending;
}

export const AUTH_SUBMIT_LABELS = {
  signin: 'Sign in to Atelier',
  signup: 'Create Atelier Account',
  forgot: 'Send reset link',
  reset: 'Update password'
};
export const AUTH_BUSY_LABELS = {
  signin: 'Signing in…',
  signup: 'Creating your account…',
  forgot: 'Sending reset link…',
  reset: 'Updating password…'
};

// Placeholder for the auth card while we find out whether someone is signed in
function renderSessionSkeleton() {
  return `
    <div class="bg-[#f6f3f0] p-6 md:p-10 rounded-xl shadow-sm border border-[#eae8e5] flex flex-col gap-6" role="status">
      <span class="sr-only">Loading your account</span>
      ${skeleton('h-11 w-full rounded-lg')}
      <div class="flex flex-col gap-2">${skeleton('h-3 w-28')}${skeleton('h-11 w-full rounded-lg')}</div>
      <div class="flex flex-col gap-2">${skeleton('h-3 w-24')}${skeleton('h-11 w-full rounded-lg')}</div>
      ${skeleton('h-[52px] w-full rounded-lg')}
    </div>
  `;
}

// Email the (simulated) reset link was sent to; shows the confirmation panel
export let resetLinkSentTo = '';
// Token from the reset link (or, in demo mode, handed back by the API)
export let resetToken = '';
export function setResetLinkSentTo(email, demoToken = '') {
  resetLinkSentTo = email;
  resetToken = demoToken;
}
export function setResetToken(token) {
  resetToken = token;
}

// Email to put back in the sign-in form, e.g. after a password reset
export let prefillEmail = '';
export function setPrefillEmail(email) {
  prefillEmail = email;
}

// Email whose password is being reset (carried from the reset link)
export let resetEmail = '';
export function setResetEmail(email) {
  resetEmail = email;
}

function renderPasswordGuidance() {
  return `
                      <div id="password-guidance" class="password-guidance" aria-hidden="true">
                        <div class="password-guidance-inner">
                          <div class="password-strength" aria-live="polite">
                            <span id="password-strength-label" class="font-body-sm text-[12px] text-[#4e4540]" data-strength="empty">Password strength</span>
                            <div id="password-strength-meter" class="password-strength-meter" role="meter" aria-label="Password strength" aria-valuemin="0" aria-valuemax="4" aria-valuenow="0">
                              <span id="password-strength-fill" class="password-strength-fill"></span>
                            </div>
                          </div>
                          <ul id="password-requirements" class="password-requirements font-body-sm text-[12px]">
                            <li data-password-rule="length" class="password-requirement"><span data-password-rule-icon aria-hidden="true">–</span><span>8+ characters</span></li>
                            <li data-password-rule="lowercase" class="password-requirement"><span data-password-rule-icon aria-hidden="true">–</span><span>Lowercase</span></li>
                            <li data-password-rule="uppercase" class="password-requirement"><span data-password-rule-icon aria-hidden="true">–</span><span>Uppercase</span></li>
                            <li data-password-rule="number" class="password-requirement"><span data-password-rule-icon aria-hidden="true">–</span><span>Number</span></li>
                            <li data-password-rule="symbol" class="password-requirement"><span data-password-rule-icon aria-hidden="true">–</span><span>Symbol</span></li>
                          </ul>
                          <p id="password-all-met" class="password-all-met" hidden>
                            <span class="password-all-met-icon" aria-hidden="true">✓</span>
                            <span>All requirements met</span>
                          </p>
                        </div>
                      </div>
                      <div class="mt-2 flex flex-col gap-1.5">
                        <label class="font-label-uppercase text-[11px] tracking-wider text-[#1b1c1a] font-semibold" for="auth-confirm-password">Confirm Password</label>
                        <input id="auth-confirm-password" class="bg-white border border-[#d1c4bd] px-4 py-2.5 rounded-lg font-body-md text-[14px] text-[#1b1c1a] outline-none focus:border-[#1b1c1a]" placeholder="Re-enter your password" type="password" autocomplete="new-password" required aria-describedby="auth-confirm-password-error"/>
                        <p id="auth-confirm-password-error" class="field-error hidden font-body-sm text-[12px]" role="alert"></p>
                      </div>
  `;
}

const fieldClass = 'bg-white border border-[#d1c4bd] px-3 py-2 rounded font-body-md text-[14px] text-[#1b1c1a] outline-none focus:border-[#1b1c1a]';

function profileInput(id, label, value, attrs = '') {
  return `
    <div class="flex flex-col gap-1">
      <label for="${id}" class="font-body-sm text-[12px] text-[#4e4540]">${label}</label>
      <input id="${id}" class="${fieldClass}" value="${escapeHtml(value)}" ${attrs.includes('type=') ? '' : 'type="text"'} ${attrs}/>
      <p id="${id}-error" class="field-error hidden font-body-sm text-[12px]" role="alert"></p>
    </div>
  `;
}

function profileSelect(id, label, options, selected) {
  return `
    <div class="flex flex-col gap-1">
      <label for="${id}" class="font-body-sm text-[12px] text-[#4e4540]">${label}</label>
      <select id="${id}" class="${fieldClass}">
        ${options.map(o => `<option value="${escapeHtml(o.value)}" ${o.value === selected ? 'selected' : ''}>${escapeHtml(o.label)}</option>`).join('')}
      </select>
    </div>
  `;
}

export function renderAccountView() {
  const isMember = !!state.user;
  const isNewPassword = accountMode === 'signup' || accountMode === 'reset';
  const user = state.user || {};
  const address = user.address || {};
  const orders = isMember ? state.myOrders : [];
  const activeOrders = orders.filter(isActiveOrder);
  const pastOrders = orders.filter(o => !isActiveOrder(o));

  return `
    <div class="flex flex-col w-full bg-[#fcf9f6] text-[#1b1c1a]">
      <div class="w-full px-4 md:px-8 lg:px-16 py-10 md:py-16">
        
        <!-- Header Section -->
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-6 border-b border-[#eae8e5]">
          <div class="flex flex-col gap-1 max-w-2xl">
            <span class="font-label-uppercase text-[11px] tracking-widest uppercase text-[#785748] font-bold">Atelier Member Access</span>
            <h1 class="font-display-hero text-[32px] md:text-[48px] text-[#1b1c1a] tracking-tight leading-tight">Your Account &amp; Vault</h1>
            <p class="font-body-lg text-[15px] md:text-[17px] text-[#4e4540] mt-1">Manage your private tasting reservations, bespoke delivery preferences, and acquire limited daily batches from our Milanese kitchen.</p>
          </div>
          <div class="hidden lg:flex items-center gap-2 bg-[#f0edea] px-4 py-2.5 rounded-xl border border-[#eae8e5]">
            <span class="material-symbols-outlined text-[#785748] text-[20px]">verified</span>
            <span class="font-label-interactive text-[13px] text-[#4e4540]">Secure Vault Encryption Active</span>
          </div>
        </div>

        <!-- Main Asymmetric Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          <!-- Left Column: Founder Promise & Editorial Visual (5 cols) -->
          <div class="lg:col-span-5 flex flex-col gap-6">
            
            <div class="bg-[#f0edea] p-6 md:p-8 rounded-xl flex flex-col gap-4 relative overflow-hidden border border-[#eae8e5]">
              <div class="absolute -right-16 -bottom-16 w-48 h-48 rounded-full bg-[#ffddb8]/20 blur-2xl pointer-events-none"></div>
              <div class="flex items-center justify-between">
                <span class="font-label-uppercase text-[11px] tracking-widest text-[#4e4540] font-bold">Founder Promise</span>
              </div>
              <p class="font-body-md text-[14px] text-[#1b1c1a] italic leading-relaxed">
                "Every tiramisu batch is spun at dawn using single-origin Venezuelan cacao, mascarpone sourced directly from Lombardy family dairies, and freshly pulled espresso shots. Your membership guarantees priority allocation before daily reserves close."
              </p>
              <div class="pt-2 flex items-center gap-3">
                <div class="w-12 h-12 rounded-full overflow-hidden border border-[#785748]/30">
                  <img class="w-full h-full object-cover" alt="Esha" src="https://lh3.googleusercontent.com/aida-public/AB6AXuC7cCO7tw2rNN8CuC_1JtxE-HGOPhpDUW5vM_qEtByDvNGDj02GOGJmndYdsJG1sKBVMTo_nRmOYclXaMB4n4xc4_0ls8bFMUKZigk9R7C5tfDF82HskaFl1Hg2hYsCG8y3S9J9EmAA4ebBy1915Y7LtFf_qozYYvDI8vJbCgDkWdxWrd5AbJcjUZsKAG0u_oaLW-gNd3Gvkhgd0ZGFp23jFUlOGXu7NwWRg9qHeLTdwLKquLmmf_v5sA"/>
                </div>
                <div>
                  <span class="font-label-interactive text-[14px] block text-[#1b1c1a] font-semibold">Esha</span>
                  <span class="font-body-sm text-[12px] text-[#80756f] block">Master Patissier &amp; Founder</span>
                </div>
              </div>
            </div>

            <!-- Privileges Mini List -->
            <div class="bg-[#f6f3f0] p-6 md:p-8 rounded-xl flex flex-col gap-4 border border-[#eae8e5]">
              <span class="font-label-uppercase text-[11px] tracking-widest text-[#1b1c1a] font-bold uppercase">Member Privileges</span>
              <div class="flex flex-col gap-3 font-body-sm text-[13px] text-[#4e4540]">
                <div class="flex items-start gap-2.5">
                  <span class="material-symbols-outlined text-[#785748] text-[18px] mt-0.5">check_circle</span>
                  <span>Early access to seasonal truffle &amp; Grand Marnier limited editions</span>
                </div>
                <div class="flex items-start gap-2.5">
                  <span class="material-symbols-outlined text-[#785748] text-[18px] mt-0.5">check_circle</span>
                  <span>Complimentary cold-chain insured express courier delivery</span>
                </div>
                <div class="flex items-start gap-2.5">
                  <span class="material-symbols-outlined text-[#785748] text-[18px] mt-0.5">check_circle</span>
                  <span>Invitation to private virtual masterclasses and tasting salons</span>
                </div>
              </div>
            </div>

          </div>

          <!-- Right Column: Authentication Card / Member Vault (7 cols) -->
          <div class="lg:col-span-7">
            ${state.sessionLoading ? renderSessionSkeleton() : isMember ? `
              <!-- Member Vault Active Screen -->
              <div class="bg-[#f6f3f0] p-6 md:p-8 rounded-xl shadow-sm border border-[#eae8e5] flex flex-col gap-6">
                <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#d1c4bd]/40">
                  <div class="flex items-center gap-3">
                    <div class="w-12 h-12 rounded-full bg-[#785748] text-white flex items-center justify-center font-display-hero text-lg">
                      ${escapeHtml(state.user.name.charAt(0))}
                    </div>
                    <div>
                      <h2 class="font-display-hero text-[22px] text-[#1b1c1a]">${escapeHtml(state.user.name)}</h2>
                      <span class="font-body-sm text-[12px] text-[#80756f]">${escapeHtml(state.user.email)} • Atelier Connoisseur Patron</span>
                    </div>
                  </div>
                  <div class="flex items-center gap-2">
                    ${['staff', 'admin'].includes(user.role) ? `<button data-nav="admin" class="px-3 py-1.5 bg-[#000000] text-white hover:bg-[#785748] rounded text-xs font-label-interactive">Admin console</button>` : ''}
                    <button id="logout-btn" class="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#d1c4bd] hover:bg-[#eae8e5] rounded text-xs font-label-interactive disabled:cursor-wait disabled:opacity-60" ${signingOut ? 'disabled aria-busy="true"' : ''}>
                      ${signingOut ? `${spinner(12)}<span>Signing out…</span>` : `<span class="material-symbols-outlined text-[16px]">logout</span><span>Sign Out</span>`}
                    </button>
                  </div>
                </div>

                <div class="flex items-center bg-[#eae8e5] p-1 rounded-lg" role="tablist">
                  ${[['orders', `Orders${activeOrders.length ? ` (${activeOrders.length} active)` : ''}`], ['profile', 'Profile &amp; address']].map(([id, label]) => `
                    <button data-account-tab="${id}" role="tab" aria-selected="${accountTab === id}" class="flex-1 py-2 px-4 rounded-md font-label-interactive text-[13px] transition-all ${accountTab === id ? 'bg-[#ffffff] text-[#1b1c1a] shadow-xs font-semibold' : 'text-[#4e4540] hover:text-[#1b1c1a]'}">${label}</button>
                  `).join('')}
                </div>

                ${accountTab === 'orders' ? `
                  <!-- Live tracking for every order still on its way -->
                  <section class="flex flex-col gap-3">
                    <span class="font-label-uppercase text-[11px] tracking-widest text-[#1b1c1a] font-bold uppercase">Track your reservations</span>
                    ${activeOrders.length ? activeOrders.map(order => renderTrackingCard(order, { canCancel: true, refresh: 'orders' })).join('') : `
                      <div class="bg-white p-5 rounded-xl border border-[#eae8e5] flex flex-wrap items-center justify-between gap-3">
                        <span class="font-body-sm text-[13px] text-[#4e4540]">No reservations on their way right now.</span>
                        <button data-nav="menu" class="px-4 py-2 bg-[#000000] text-white rounded font-label-interactive text-[12px] uppercase tracking-wider hover:bg-[#785748]">Browse menu</button>
                      </div>
                    `}
                  </section>

                  <!-- Order history -->
                  <section class="flex flex-col gap-3">
                    <span class="font-label-uppercase text-[11px] tracking-widest text-[#1b1c1a] font-bold uppercase">Past orders</span>
                    ${pastOrders.length ? pastOrders.map(order => renderOrderRow(order)).join('') : `
                      <p class="font-body-sm text-[13px] text-[#80756f]">Delivered and cancelled orders for ${escapeHtml(state.user.email)} will appear here.</p>
                    `}
                  </section>
                ` : `
                  <!-- Profile & saved address -->
                  <form id="profile-form" class="bg-white p-5 rounded-xl border border-[#eae8e5] flex flex-col gap-4" novalidate>
                    <span class="font-label-uppercase text-[11px] tracking-widest text-[#1b1c1a] font-bold uppercase">Profile &amp; Delivery Address</span>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                      ${profileInput('profile-name', 'Full name', user.name, 'required minlength="2" autocomplete="name"')}
                      ${profileInput('profile-phone', 'Phone', user.phone, `type="tel" inputmode="tel" autocomplete="tel" pattern="${BD_PHONE_PATTERN}" data-pattern-message="Enter a Bangladeshi mobile number, e.g. 01712345678."`)}
                      ${profileSelect('profile-city', 'Preferred atelier city', CITY_OPTIONS.map(c => ({ value: c.value, label: c.label })), user.city)}
                      ${profileInput('address-recipient', 'Recipient name', address.recipientName, 'autocomplete="name"')}
                      ${profileSelect('address-zone', 'Delivery zone', [{ value: '', label: 'Choose a zone' }, ...delivery.zones.map(z => ({ value: z.id, label: z.name }))], address.zoneId)}
                      ${profileSelect('address-window', 'Preferred time window', [{ value: '', label: 'No preference' }, ...delivery.windows.map(w => ({ value: w.id, label: w.label }))], address.windowId)}
                    </div>
                    ${profileInput('address-street', 'Street address', address.street, 'autocomplete="street-address"')}
                    ${profileInput('address-instructions', 'Delivery instructions (optional)', address.instructions, 'maxlength="300"')}
                    <button type="submit" class="self-start px-5 py-2.5 bg-[#000000] text-white rounded font-label-interactive text-[12px] uppercase tracking-wider hover:bg-[#785748]">Save details</button>
                  </form>

                  <div class="bg-white p-4 rounded-lg border border-[#eae8e5]">
                    <span class="font-label-uppercase text-[10px] text-[#80756f] block mb-1">Patron Concierge</span>
                    <p class="font-body-sm text-[13px] text-[#1b1c1a] font-medium">Direct Line to Head Pâtissier</p>
                    <p class="font-body-sm text-[12px] text-[#785748]">projectbyesha@gmail.com</p>
                  </div>
                `}
              </div>
            ` : signedOut ? `
              <!-- Just signed out -->
              <div class="bg-[#f6f3f0] p-6 md:p-10 rounded-xl shadow-sm border border-[#eae8e5] flex flex-col items-center gap-5 text-center" role="status">
                <div class="w-14 h-14 rounded-full bg-[#f3ded4] text-[#785748] flex items-center justify-center">
                  <span class="material-symbols-outlined text-[28px]">logout</span>
                </div>
                <div class="flex flex-col gap-1.5">
                  <h2 class="font-display-hero text-[26px] text-[#1b1c1a]">You're signed out</h2>
                  <p class="font-body-md text-[14px] text-[#4e4540] max-w-md">See you soon, ${escapeHtml((signedOut.name || '').split(' ')[0] || 'patron')}. Your reservations stay safe in your vault. Sign in any time to track them.</p>
                </div>
                <div class="flex w-full max-w-sm flex-col gap-2">
                  <button id="signed-out-signin" class="w-full py-3.5 bg-[#000000] hover:bg-[#785748] text-white font-label-interactive text-[13px] tracking-wider uppercase rounded-lg transition-colors" type="button">Sign in again</button>
                  <div class="grid grid-cols-2 gap-2">
                    <button data-nav="menu" class="py-3 bg-white border border-[#d1c4bd] hover:bg-[#eae8e5] text-[#1b1c1a] font-label-interactive text-[12px] tracking-wider uppercase rounded-lg" type="button">Continue shopping</button>
                    <button data-nav="track" class="py-3 bg-white border border-[#d1c4bd] hover:bg-[#eae8e5] text-[#1b1c1a] font-label-interactive text-[12px] tracking-wider uppercase rounded-lg" type="button">Track an order</button>
                  </div>
                </div>
                <p class="font-body-sm text-[12px] text-[#80756f]">On a shared device? You're fully signed out. Your tray here is now empty.</p>
              </div>
            ` : `
              <!-- Auth Card -->
              <div class="bg-[#f6f3f0] p-6 md:p-10 rounded-xl shadow-sm border border-[#eae8e5] flex flex-col gap-6">
                
                <!-- Auth Tabs -->
                ${accountMode === 'forgot' || accountMode === 'reset' ? `
                  <div class="flex flex-col gap-1">
                    <h2 class="font-display-hero text-[24px] text-[#1b1c1a]">${accountMode === 'forgot' ? 'Reset your password' : 'Choose a new password'}</h2>
                    <p class="font-body-sm text-[13px] text-[#4e4540]">${accountMode === 'forgot'
                      ? 'Enter the email you registered with and we will send you a reset link.'
                      : `Setting a new password for ${escapeHtml(resetEmail || 'your account')}.`}</p>
                  </div>
                ` : `
                <div class="flex items-center bg-[#eae8e5] p-1 rounded-lg">
                  <button id="auth-tab-signin" class="flex-1 py-2 px-4 rounded-md font-label-interactive text-[13px] transition-all ${accountMode === 'signin' ? 'bg-[#ffffff] text-[#1b1c1a] shadow-xs font-semibold' : 'text-[#4e4540] hover:text-[#1b1c1a]'}">Sign In</button>
                  <button id="auth-tab-signup" class="flex-1 py-2 px-4 rounded-md font-label-interactive text-[13px] transition-all ${accountMode === 'signup' ? 'bg-[#ffffff] text-[#1b1c1a] shadow-xs font-semibold' : 'text-[#4e4540] hover:text-[#1b1c1a]'}">Create Account</button>
                </div>
                `}

                <!-- Form Area -->
                ${accountMode === 'forgot' && resetLinkSentTo ? `
                  <div class="flex flex-col gap-3 rounded-lg border border-[#d1c4bd] bg-white p-5">
                    <span class="material-symbols-outlined text-[28px] text-[#785748]">mark_email_read</span>
                    <p class="font-body-md text-[14px] text-[#1b1c1a]">If an account exists for <strong>${escapeHtml(resetLinkSentTo)}</strong>, a reset link is on its way. It expires in 60 minutes.</p>
                    ${resetToken ? `
                      <p class="font-body-sm text-[12px] text-[#80756f]">Demo: emails are simulated, so open the link here. It is also listed in the admin Outbox.</p>
                      <button type="button" id="auth-open-reset-link" class="self-start rounded bg-[#000000] px-4 py-2 font-label-interactive text-[13px] text-white hover:bg-[#785748]">Open reset link</button>
                    ` : ''}
                  </div>
                ` : `
                <form id="auth-form" class="flex flex-col gap-4" novalidate>
                  ${accountMode === 'signup' ? `
                    <div class="flex flex-col gap-1.5">
                      <label class="font-label-uppercase text-[11px] tracking-wider text-[#1b1c1a] font-semibold" for="auth-fullname">Full Name</label>
                      <input id="auth-fullname" class="bg-white border border-[#d1c4bd] px-4 py-2.5 rounded-lg font-body-md text-[14px] text-[#1b1c1a] outline-none focus:border-[#1b1c1a]" placeholder="e.g. Contessa Elena Vance" type="text" required aria-describedby="auth-fullname-error"/>
                      <p id="auth-fullname-error" class="field-error hidden font-body-sm text-[12px]" role="alert"></p>
                    </div>
                  ` : ''}

                  ${accountMode !== 'reset' ? `
                  <div class="flex flex-col gap-1.5">
                    <label class="font-label-uppercase text-[11px] tracking-wider text-[#1b1c1a] font-semibold" for="auth-email">Email Address</label>
                    <input id="auth-email" class="bg-white border border-[#d1c4bd] px-4 py-2.5 rounded-lg font-body-md text-[14px] text-[#1b1c1a] outline-none focus:border-[#1b1c1a]" value="${escapeHtml(prefillEmail)}" placeholder="you@example.com" type="email" required aria-describedby="auth-email-error"/>
                    <p id="auth-email-error" class="field-error hidden font-body-sm text-[12px]" role="alert"></p>
                  </div>
                  ` : ''}

                  ${accountMode !== 'forgot' ? `

                  <div class="flex flex-col gap-1.5">
                    <div class="flex items-center justify-between">
                      <label class="font-label-uppercase text-[11px] tracking-wider text-[#1b1c1a] font-semibold" for="auth-password">${accountMode === 'reset' ? 'New Password' : 'Password'}</label>
                      ${accountMode === 'signin' ? `<button type="button" id="auth-forgot-link" class="font-body-sm text-[12px] text-[#785748] hover:text-[#1b1c1a] transition-colors">Forgot password?</button>` : ''}
                    </div>
                    <div class="relative">
                      <input id="auth-password" class="w-full bg-white border border-[#d1c4bd] px-4 pr-12 py-2.5 rounded-lg font-body-md text-[14px] text-[#1b1c1a] outline-none focus:border-[#1b1c1a]" placeholder="••••••••••••" type="password" autocomplete="${isNewPassword ? 'new-password' : 'current-password'}" ${isNewPassword ? 'minlength="8"' : ''} required aria-describedby="${isNewPassword ? 'password-guidance ' : ''}auth-password-error"/>
                      <button id="toggle-password-visibility" class="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded text-[#80756f] transition-colors hover:text-[#1b1c1a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#785748]" type="button" aria-label="Show password" aria-pressed="false" aria-controls="auth-password">
                        <span class="material-symbols-outlined text-[19px]" aria-hidden="true">visibility</span>
                      </button>
                    </div>
                    <p id="auth-password-error" class="field-error hidden font-body-sm text-[12px]" role="alert"></p>
                    ${isNewPassword ? renderPasswordGuidance() : ''}
                  </div>
                  ` : ''}

                  ${accountMode === 'signup' ? `
                    <div class="flex flex-col gap-1.5">
                      <label class="font-label-uppercase text-[11px] tracking-wider text-[#1b1c1a] font-semibold" for="city">Preferred Atelier City</label>
                      ${renderCustomSelect({
                        id: 'auth-city',
                        selectedValue: selectedCity,
                        options: CITY_OPTIONS
                      })}
                    </div>
                  ` : ''}

                  <div class="pt-2">
                    <button class="w-full py-4 bg-[#000000] hover:bg-[#785748] text-[#ffffff] font-label-interactive text-[13px] tracking-wider uppercase rounded-lg transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:cursor-wait disabled:bg-[#785748]" type="submit" ${authPending ? 'disabled aria-busy="true"' : ''}>
                      ${authPending ? `${spinner(16)}<span>${AUTH_BUSY_LABELS[accountMode]}</span>` : `
                      <span>${AUTH_SUBMIT_LABELS[accountMode]}</span>
                      <span class="material-symbols-outlined text-[18px]">arrow_forward</span>`}
                    </button>
                  </div>
                  ${accountMode === 'forgot' || accountMode === 'reset' ? `
                    <button type="button" id="auth-back-signin" class="self-center font-body-sm text-[13px] text-[#785748] underline underline-offset-2 hover:text-[#1b1c1a]">Back to sign in</button>
                  ` : ''}
                </form>
                `}

                <div class="pt-1 flex items-center justify-center gap-2 text-[#80756f] font-body-sm text-[12px] text-center">
                  <span class="material-symbols-outlined text-[16px]">lock</span>
                  <span>Protected by 256-bit SSL encryption &amp; strict patron confidentiality.</span>
                </div>
              </div>
            `}
          </div>

        </div>
      </div>
    </div>
  `;
}

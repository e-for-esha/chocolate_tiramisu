import { api, query } from './api.js';

const VALID_PAGES = ['home', 'menu', 'cart', 'checkout', 'account', 'build-box', 'gallery', 'contact', 'track',
  'delivery', 'allergens', 'gifting', 'masterclasses', 'privacy', 'terms', 'admin'];

// Each page has a real path (/admin, /menu); home is "/".
export function pathFor(page) {
  return page === 'home' ? '/' : `/${page}`;
}

// Old #/page links still work: rewrite them to the real path before we read it.
// Unknown paths fall back to home.
function normaliseLocation() {
  const { hash, pathname, search } = window.location;
  if (hash.startsWith('#/')) {
    const [page, query] = hash.slice(2).split('?');
    history.replaceState(null, '', pathFor(page.replace(/\/$/, '') || 'home') + (query ? `?${query}` : ''));
  } else if (pathname.length > 1 && pathname.endsWith('/')) {
    history.replaceState(null, '', pathname.replace(/\/+$/, '') + search);
  }
}

export function pageFromLocation() {
  const page = window.location.pathname.replace(/^\/+|\/+$/g, '');
  return VALID_PAGES.includes(page) ? page : 'home';
}

// Query parameters on the current URL, e.g. /account?reset=TOKEN
export function urlParams() {
  return new URLSearchParams(window.location.search);
}

normaliseLocation();
if (pathFor(pageFromLocation()) !== window.location.pathname) history.replaceState(null, '', '/');

export const state = {
  activePage: pageFromLocation(), // 'home' | 'menu' | 'cart' | 'checkout' | 'account' | 'build-box' | 'gallery'
  mobileMenuOpen: false,
  mobileMenuClosing: false,
  mobileMenuTimeout: null,
  currency: 'BDT', // 'BDT' (৳) or 'USD' ($)
  cart: [
  ],
  wishlist: [],
  cartTotals: null, // from the API
  cartZone: '', // delivery zone the totals are priced for
  coupon: { code: '', applied: false },
  giftNote: '',
  giftNoteDirty: false, // typed but not yet saved
  ribbonColor: '#241913',
  user: null, // from /api/auth/me: { id, name, email, role, phone, city, address }
  sessionLoading: true, // until /api/auth/me answers, we don't know who is signed in
  myOrders: [],
  freeShippingThresholdBdt: 3500,
  freeShippingThresholdUsd: 85,
  toastMessage: null,
  toastTimeout: null,
  pageLoading: true,
  pageLoadStartedAt: 0,
  pageLoadTimer: null
};

const listeners = [];

export function subscribe(listener) {
  listeners.push(listener);
  return () => {
    const idx = listeners.indexOf(listener);
    if (idx > -1) listeners.splice(idx, 1);
  };
}

export function notify() {
  listeners.forEach(fn => fn(state));
}

const MOBILE_MENU_EXIT_MS = 170;

function scheduleMobileMenuUnmount() {
  if (state.mobileMenuTimeout) clearTimeout(state.mobileMenuTimeout);
  state.mobileMenuTimeout = setTimeout(() => {
    state.mobileMenuOpen = false;
    state.mobileMenuClosing = false;
    state.mobileMenuTimeout = null;
    notify();
  }, MOBILE_MENU_EXIT_MS);
}

function markMobileMenuClosing() {
  if (!state.mobileMenuOpen || state.mobileMenuClosing) return false;
  state.mobileMenuClosing = true;
  scheduleMobileMenuUnmount();
  return true;
}

export function toggleMobileMenu() {
  if (state.mobileMenuOpen) {
    if (markMobileMenuClosing()) notify();
    return;
  }
  state.mobileMenuOpen = true;
  state.mobileMenuClosing = false;
  notify();
}

export function closeMobileMenu() {
  if (markMobileMenuClosing()) notify();
}

// Curtain timings. The first paint gets a deliberate ~3s reveal, then every
// navigation draws a random 1-1.5s duration so the wait never feels canned.
// These are the single source of truth: startPageLoad copies the chosen value
// onto state.pageLoadDuration, which both the lift timer and the progress
// sweep read, so nothing needs to be kept in sync by hand elsewhere.
export const FIRST_LOAD_MS = 3000;
export const NAV_LOAD_MIN_MS = 1000;
export const NAV_LOAD_MAX_MS = 1500;

function randomNavigationDuration() {
  const span = NAV_LOAD_MAX_MS - NAV_LOAD_MIN_MS + 1;
  return NAV_LOAD_MIN_MS + Math.floor(Math.random() * span);
}

// Kick off a page load curtain. Callers render once afterwards; this never
// notifies on its own so a navigation stays a single re-render.
const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const REDUCED_MOTION_LOAD_MS = 250;

export function startPageLoad(durationMs = randomNavigationDuration()) {
  if (state.pageLoadTimer) clearTimeout(state.pageLoadTimer);
  // Reduced-motion visitors skip the long curtain and just get a brief fade
  state.pageLoadDuration = prefersReducedMotion() ? REDUCED_MOTION_LOAD_MS : durationMs;
  state.pageLoading = true;
  state.pageLoadStartedAt = performance.now();
  state.pageLoadTimer = setTimeout(() => {
    state.pageLoading = false;
    state.pageLoadTimer = null;
    notify();
  }, state.pageLoadDuration);
}

export function navigateTo(page) {
  const pageChanged = page !== state.activePage;
  state.activePage = page;
  markMobileMenuClosing();
  if (pageChanged) {
    const target = pathFor(page);
    if (window.location.pathname !== target) history.pushState(null, '', target);
    startPageLoad();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
  notify();
}

export function showToast(msg) {
  state.toastMessage = msg;
  if (state.toastTimeout) clearTimeout(state.toastTimeout);
  notify();
  state.toastTimeout = setTimeout(() => {
    state.toastMessage = null;
    notify();
  }, 3200);
}

// --- Tray (cart) — the API owns lines, prices and totals ---------------------

const EMPTY_TOTALS = {
  itemsCount: 0, subtotalBdt: 0, subtotalUsd: 0, discountBdt: 0, discountUsd: 0,
  shippingBdt: 0, shippingUsd: 0, totalBdt: 0, totalUsd: 0, isFreeDelivery: false,
  freeDeliveryThresholdBdt: 3500, freeDeliveryThresholdUsd: 85,
  amountAwayBdt: 3500, amountAwayUsd: 85, progressPercent: 0
};

// Tray changes the API hasn't confirmed yet, oldest first. They are sent one at a
// time, so the server applies them in click order, and every cart the API returns
// is shown with the still-queued changes layered on top — the tray never waits.
const pendingOps = []; // { kind: 'add' | 'set' | 'remove', ..., sending, done }
let pendingSeq = 0;
let serverCart = null; // the last cart the API returned

const lineSums = lines => lines.reduce((sum, i) => ({
  count: sum.count + i.quantity,
  bdt: sum.bdt + (i.priceBdt || 0) * i.quantity,
  usd: sum.usd + (i.priceUsd || 0) * i.quantity
}), { count: 0, bdt: 0, usd: 0 });

function layerOp(op) {
  if (op.kind === 'add') {
    const { product, qty, key } = op;
    const existing = !product.boxConfig && state.cart.find(i => i.productId === product.id);
    if (existing) {
      existing.quantity += qty;
    } else {
      state.cart.push({
        id: key, productId: product.boxConfig ? null : product.id, name: product.name, edition: product.edition,
        subtitle: product.weight ? `${product.weight} • Artisanal Reserve` : '', image: product.image,
        priceBdt: product.priceBdt, priceUsd: product.priceUsd, quantity: qty,
        boxConfig: product.boxConfig || null, pending: true
      });
    }
  } else {
    const line = state.cart.find(i => String(i.id) === String(op.itemId));
    if (line) line.quantity = op.kind === 'remove' ? 0 : op.quantity;
  }
}

// Server cart + queued changes. Line prices are known, so the subtotal and total
// move by the difference; the API's next answer brings exact delivery and discounts.
function showCart() {
  const t = serverCart?.totals || EMPTY_TOTALS;
  state.cart = (serverCart?.items || []).map(i => ({ ...i }));
  if (!pendingOps.length) {
    state.cartTotals = serverCart ? t : null;
    return;
  }
  const before = lineSums(state.cart);
  pendingOps.forEach(layerOp);
  state.cart = state.cart.filter(i => i.quantity > 0);
  const after = lineSums(state.cart);
  state.cartTotals = {
    ...t,
    itemsCount: Math.max(0, t.itemsCount + after.count - before.count),
    subtotalBdt: Math.max(0, t.subtotalBdt + after.bdt - before.bdt),
    subtotalUsd: Math.max(0, t.subtotalUsd + after.usd - before.usd),
    totalBdt: Math.max(0, t.totalBdt + after.bdt - before.bdt),
    totalUsd: Math.max(0, t.totalUsd + after.usd - before.usd)
  };
}

export function applyCart(cart) {
  serverCart = cart;
  state.ribbonColor = cart.ribbonColor;
  // Keep a note being typed; take the server's once it has been saved
  if (!state.giftNoteDirty) state.giftNote = cart.giftNote;
  state.coupon = { code: cart.voucherCode || '', applied: !!cart.voucherCode };
  state.freeShippingThresholdBdt = cart.totals.freeDeliveryThresholdBdt;
  state.freeShippingThresholdUsd = cart.totals.freeDeliveryThresholdUsd;
  showCart();
}

// Run a cart request, apply the returned cart, toast success or the API's error
async function cartRequest(promise, successMessage) {
  try {
    const data = await promise;
    applyCart(data.cart);
    if (successMessage) showToast(successMessage);
    notify();
    return true;
  } catch (err) {
    showToast(err.message);
    return false;
  }
}

export function setCartZone(zoneId) {
  state.cartZone = zoneId;
  return loadCart();
}

export function loadCart() {
  // Mid-queue, a fetched cart may already hold a change that's also layered on top; fetch after
  if (draining) {
    reloadAfterDrain = true;
    return Promise.resolve(true);
  }
  return cartRequest(api.get('/cart' + query({ zone: state.cartZone })));
}

const withZone = path => path + query({ zone: state.cartZone });

const CART_RETRIES = 3;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
// Worth retrying: no response, server errors, timeouts and rate limits — not validation errors
const isRetryable = err => err.status === 0 || err.status >= 500 || err.status === 408 || err.status === 429;

function sendOp(op) {
  if (op.kind === 'add') return api.post(withZone('/cart/items'), op.body);
  if (op.kind === 'set') return api.patch(withZone(`/cart/items/${op.itemId}`), { quantity: op.quantity });
  return api.delete(withZone(`/cart/items/${op.itemId}`));
}

let draining = false;
let reloadAfterDrain = false;

// Send queued changes one by one, each with up to CART_RETRIES retries (0.5s, 1s, 2s apart).
// A change that still fails is dropped with a toast, which rolls the tray back.
async function drainCart() {
  if (draining) return;
  draining = true;
  let resync = false;
  while (pendingOps.length) {
    const op = pendingOps[0];
    op.sending = true;
    let cart = null;
    let error = null;
    for (let attempt = 0; attempt <= CART_RETRIES; attempt++) {
      try {
        cart = (await sendOp(op)).cart;
        break;
      } catch (err) {
        error = err;
        if (!isRetryable(err) || attempt === CART_RETRIES) break;
        await sleep(500 * 2 ** attempt);
      }
    }
    pendingOps.shift();
    if (cart) {
      applyCart(cart);
    } else {
      showToast(`${op.failure}: ${error.message}`);
      showCart();
      resync = true;
    }
    // Before the queue empties, check the tray against the server once after a failure
    // (or for a reload asked for meanwhile, e.g. a new delivery zone)
    if ((resync || reloadAfterDrain) && !pendingOps.length) {
      resync = false;
      reloadAfterDrain = false;
      try {
        applyCart((await api.get(withZone('/cart'))).cart);
      } catch { /* keep the rolled-back view */ }
    }
    notify();
    op.done(!!cart);
  }
  draining = false;
}

function queueCartChange(op) {
  const done = new Promise(resolve => { op.done = resolve; });
  pendingOps.push(op);
  showCart();
  notify();
  drainCart();
  return done;
}

// product: a catalog product, or { boxConfig, name } for a custom tasting box
export function addToCart(product, qty = 1) {
  showToast(`Added "${product.name}" to Atelier Tray`);
  return queueCartChange({
    kind: 'add', product, qty, key: `pending-${++pendingSeq}`,
    body: product.boxConfig ? { box: product.boxConfig, quantity: qty } : { productId: product.id, quantity: qty },
    failure: `Couldn't add "${product.name}" to your Tray`
  });
}

// A line from an add still in flight has no server id yet; one still queued can just change its add
function changePendingLine(item, quantity) {
  const add = pendingOps.find(op => op.kind === 'add' && op.key === item.id);
  if (!add || add.sending) {
    showToast('Still adding this to your Tray, one moment…');
    return Promise.resolve(false);
  }
  if (quantity > 0) {
    add.qty = quantity;
    add.body = { ...add.body, quantity };
  } else {
    pendingOps.splice(pendingOps.indexOf(add), 1);
    add.done(false);
    showToast('Item removed from Tray');
  }
  showCart();
  notify();
  return Promise.resolve(true);
}

export function updateCartQuantity(cartItemId, delta) {
  const item = state.cart.find(i => String(i.id) === String(cartItemId));
  if (!item) return Promise.resolve(false);
  const quantity = Math.max(0, item.quantity + delta);
  if (item.pending) return changePendingLine(item, quantity);
  if (quantity === 0) return removeCartItem(item.id);
  // Rapid clicks fold into the queued change for this line rather than one request each
  const queued = pendingOps.find(op => op.kind === 'set' && !op.sending && String(op.itemId) === String(item.id));
  if (queued) {
    queued.quantity = quantity;
    showCart();
    notify();
    return Promise.resolve(true);
  }
  return queueCartChange({ kind: 'set', itemId: item.id, quantity, failure: `Couldn't update "${item.name}"` });
}

export function removeCartItem(cartItemId) {
  const item = state.cart.find(i => String(i.id) === String(cartItemId));
  if (!item) return Promise.resolve(false);
  if (item.pending) return changePendingLine(item, 0);
  // A queued quantity change for this line is moot now
  const queued = pendingOps.findIndex(op => op.kind === 'set' && !op.sending && String(op.itemId) === String(item.id));
  if (queued > -1) pendingOps.splice(queued, 1)[0].done(false);
  showToast('Item removed from Tray');
  return queueCartChange({ kind: 'remove', itemId: item.id, failure: `Couldn't remove "${item.name}"` });
}

export function applyCoupon(code) {
  const clean = (code || '').trim();
  if (!clean) {
    showToast('Enter a voucher code first');
    return Promise.resolve(false);
  }
  return cartRequest(api.post(withZone('/cart/voucher'), { code: clean }), `Voucher ${clean.toUpperCase()} applied`);
}

export function removeCoupon() {
  return cartRequest(api.delete(withZone('/cart/voucher')), 'Coupon removed');
}

export async function saveGift(message = 'Handwritten Calligraphy Note saved for packaging') {
  const ok = await cartRequest(
    api.put(withZone('/cart/gift'), { giftNote: state.giftNote, ribbonColor: state.ribbonColor }), message);
  if (ok) state.giftNoteDirty = false;
  return ok;
}

// Totals as the views expect them (computed by the API)
export function getCartTotals() {
  const t = state.cartTotals || EMPTY_TOTALS;
  return { ...t, totalItemsCount: t.itemsCount };
}

// Lines, gift note, ribbon, voucher and totals for the local order flow.
// Replaced by POST /api/orders in the checkout step.
export function buildOrderDraft() {
  return {
    items: state.cart.map(item => ({
      productId: item.productId,
      name: item.name,
      quantity: item.quantity,
      priceBdt: item.priceBdt,
      priceUsd: item.priceUsd,
      boxConfig: item.boxConfig || null
    })),
    giftNote: state.giftNote.trim(),
    ribbonColor: state.ribbonColor,
    voucher: state.coupon.applied ? state.coupon.code : null,
    totals: getCartTotals()
  };
}

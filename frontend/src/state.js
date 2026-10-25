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

export function applyCart(cart) {
  state.cart = cart.items;
  state.cartTotals = cart.totals;
  state.ribbonColor = cart.ribbonColor;
  // Keep a note being typed; take the server's once it has been saved
  if (!state.giftNoteDirty) state.giftNote = cart.giftNote;
  state.coupon = { code: cart.voucherCode || '', applied: !!cart.voucherCode };
  state.freeShippingThresholdBdt = cart.totals.freeDeliveryThresholdBdt;
  state.freeShippingThresholdUsd = cart.totals.freeDeliveryThresholdUsd;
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
  return cartRequest(api.get('/cart' + query({ zone: state.cartZone })));
}

const withZone = path => path + query({ zone: state.cartZone });

// product: a catalog product, or { boxConfig, name } for a custom tasting box
export function addToCart(product, qty = 1) {
  const body = product.boxConfig ? { box: product.boxConfig, quantity: qty } : { productId: product.id, quantity: qty };
  return cartRequest(api.post(withZone('/cart/items'), body), `Added "${product.name}" to Atelier Tray`);
}

export function updateCartQuantity(cartItemId, delta) {
  const item = state.cart.find(i => String(i.id) === String(cartItemId));
  if (!item) return Promise.resolve(false);
  const quantity = Math.max(0, item.quantity + delta);
  return cartRequest(api.patch(withZone(`/cart/items/${item.id}`), { quantity }), quantity === 0 ? 'Item removed from Tray' : '');
}

export function removeCartItem(cartItemId) {
  return cartRequest(api.delete(withZone(`/cart/items/${cartItemId}`)), 'Item removed from Tray');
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

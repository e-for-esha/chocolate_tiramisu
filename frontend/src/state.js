import { loadUser, saveUser } from './store/session.js';
import { findVoucher } from './data/vouchers.js';

const VALID_PAGES = ['home', 'menu', 'cart', 'checkout', 'account', 'build-box', 'gallery', 'contact', 'track',
  'delivery', 'allergens', 'gifting', 'masterclasses', 'privacy', 'terms', 'admin'];

// Deep links live in the hash so a reload lands on the page we left.
export function pageFromLocation() {
  const page = (window.location.hash || '').replace(/^#\/?/, '');
  return VALID_PAGES.includes(page) ? page : 'home';
}

export const state = {
  activePage: pageFromLocation(), // 'home' | 'menu' | 'cart' | 'checkout' | 'account' | 'build-box' | 'gallery'
  mobileMenuOpen: false,
  mobileMenuClosing: false,
  mobileMenuTimeout: null,
  currency: 'BDT', // 'BDT' (৳) or 'USD' ($)
  cart: [
  ],
  wishlist: [],
  coupon: {
    code: '',
    percent: 0,
    applied: false
  },
  giftNote: '',
  ribbonColor: '#241913',
  deliveryFeeBdt: 480,
  deliveryFeeUsd: 5.00,
  user: loadUser(), // { name, email, city, phone, address }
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
    const target = `#/${page}`;
    if (window.location.hash !== target) window.location.hash = target;
    startPageLoad();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
  notify();
}

export function setUser(user) {
  state.user = user;
  saveUser(user);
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

// Wishlist entries are product snapshots so the panel can render without a lookup
export function toggleWishlist(product) {
  const index = state.wishlist.findIndex(p => p.id === product.id);
  if (index > -1) {
    state.wishlist.splice(index, 1);
    showToast('Removed from atelier wishlist');
  } else {
    state.wishlist.push(product);
    showToast('Saved to your private atelier wishlist');
  }
  notify();
}

export function addToCart(product, qty = 1) {
  // Custom boxes are one-offs, so they never merge into an existing line
  const existing = !product.boxConfig && state.cart.find(item => item.productId === product.id);
  if (existing) {
    existing.quantity += qty;
  } else {
    state.cart.push({
      id: 'cart-' + Date.now(),
      productId: product.id,
      name: product.name,
      edition: product.edition,
      subtitle: `${product.weight} • Artisanal Reserve`,
      priceUsd: product.priceUsd,
      priceBdt: product.priceBdt || 1650,
      quantity: qty,
      image: product.image,
      boxConfig: product.boxConfig ? structuredClone(product.boxConfig) : null
    });
  }
  showToast(`Added "${product.name}" to Atelier Tray`);
  notify();
}

export function updateCartQuantity(cartItemId, delta) {
  const item = state.cart.find(i => i.id === cartItemId);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) {
    state.cart = state.cart.filter(i => i.id !== cartItemId);
    showToast('Item removed from Tray');
  }
  notify();
}

export function removeCartItem(cartItemId) {
  state.cart = state.cart.filter(i => i.id !== cartItemId);
  showToast('Item removed from Tray');
  notify();
}

export function applyCoupon(code) {
  const voucher = findVoucher(code);
  if (!voucher) {
    showToast('Invalid voucher code. Try WELCOME10 or ESHA2025');
  } else if (voucher.type === 'percent') {
    state.coupon = { code: voucher.code, percent: voucher.percent, applied: true };
    showToast(`Coupon ${voucher.code} applied! (${voucher.percent}% discount)`);
  } else {
    state.coupon = { code: voucher.code, percent: 0, discountFixedBdt: voucher.amountBdt, discountFixedUsd: voucher.amountUsd, applied: true };
    showToast(`Voucher ${voucher.code} applied! ($${voucher.amountUsd} / ৳${voucher.amountBdt} off)`);
  }
  notify();
}

export function removeCoupon() {
  state.coupon = { code: '', percent: 0, discountFixed: 0, applied: false };
  showToast('Coupon removed');
  notify();
}

export function getCartTotals() {
  const totalItemsCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalBdt = state.cart.reduce((sum, item) => sum + (item.priceBdt * item.quantity), 0);
  const subtotalUsd = state.cart.reduce((sum, item) => sum + (item.priceUsd * item.quantity), 0);
  
  let discountBdt = 0;
  let discountUsd = 0;
  if (state.coupon.applied) {
    if (state.coupon.percent) {
      discountBdt = Math.round(subtotalBdt * (state.coupon.percent / 100));
      discountUsd = Math.round(subtotalUsd * (state.coupon.percent / 100));
    } else if (state.coupon.discountFixedBdt) {
      discountBdt = state.coupon.discountFixedBdt;
      discountUsd = state.coupon.discountFixedUsd;
    }
  }

  const isFreeDelivery = subtotalBdt >= state.freeShippingThresholdBdt;
  const shippingBdt = isFreeDelivery ? 0 : state.deliveryFeeBdt;
  const shippingUsd = isFreeDelivery ? 0 : state.deliveryFeeUsd;

  const totalBdt = Math.max(0, subtotalBdt - discountBdt + shippingBdt);
  const totalUsd = Math.max(0, subtotalUsd - discountUsd + shippingUsd);
  const amountAwayBdt = Math.max(0, state.freeShippingThresholdBdt - subtotalBdt);
  const progressPercent = Math.min(100, Math.round((subtotalBdt / state.freeShippingThresholdBdt) * 100));

  return {
    totalItemsCount,
    subtotalBdt,
    subtotalUsd,
    discountBdt,
    discountUsd,
    shippingBdt,
    shippingUsd,
    totalBdt,
    totalUsd,
    isFreeDelivery,
    amountAwayBdt,
    progressPercent
  };
}

// Everything the order needs from the tray: lines (with box details),
// gift note, ribbon, voucher and totals. Checkout adds contact/delivery.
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

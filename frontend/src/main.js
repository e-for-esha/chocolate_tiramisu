import './index.css';
import confetti from 'canvas-confetti';
import { 
  state, 
  subscribe, 
  navigateTo, 
  addToCart, 
  updateCartQuantity, 
  removeCartItem, 
  applyCoupon, 
  removeCoupon, 
  toggleMobileMenu,
  closeMobileMenu,
  startPageLoad,
  pageFromLocation,
  FIRST_LOAD_MS,
  showToast,
  saveGift,
  setCartZone,
  loadCart,
  urlParams
} from './state.js';
import { cachedProduct, fetchProduct, loadFeatured, loadBoxOptions } from './store/catalog.js';
import { renderHeader } from './components/header.js';
import { renderFooter } from './components/footer.js';
import { renderHomeView } from './views/homeView.js';
import { 
  renderMenuView, 
  menuFilterState, 
  setMenuFilter, 
  resetMenuFilters,
  refreshCatalog
} from './views/menuView.js';
import { renderCartView, toggleGiftAccordion } from './views/cartView.js';
import { renderCheckoutView, checkoutFormData, setCheckoutField } from './views/checkoutView.js';
import {
  renderAccountView,
  accountMode,
  setAccountMode,
  setSelectedCity,
  resetLinkSentTo,
  setResetLinkSentTo,
  setResetEmail,
  selectedCity,
  resetToken,
  setResetToken,
  setPrefillEmail,
  authPending,
  setAuthPending,
  AUTH_BUSY_LABELS,
  setAccountTab,
  signingOut,
  setSigningOut,
  signedOut,
  setSignedOut
} from './views/accountView.js';
import { markBusy, whileBusy } from './components/loaders.js';
import {
  loadSession,
  signIn,
  signUp,
  signOut,
  requestPasswordReset,
  resetPassword,
  updateProfile,
  cancelOrder,
  loadMyOrders,
  toggleWishlist
} from './store/account.js';
import { 
  renderBuildBoxView, 
  boxConfig, 
  setBoxSize, 
  setSlotFlavor 
} from './views/buildBoxView.js';
import { renderGalleryView } from './views/galleryView.js';
import { renderContactView, contactDraft, contactSending, setContactStatus, clearContactDraft } from './views/contactView.js';
import { renderInfoView } from './views/infoView.js';
import { renderAdminView, bindAdminHandlers, loadAdminTab, adminState, isStaff } from './views/adminView.js';
import { renderTrackView, setTrackLookup, prefillTrackLookup, trackLookup } from './views/trackView.js';
import { 
  renderWishlistModal, 
  renderOrderSuccessModal, 
  renderCartDrawer,
  renderToast,
  setWishlistModal,
  setCartDrawer,
  cartDrawerOpen,
  setOrderSuccessModal,
  orderSuccessModal
} from './components/modals.js';
import { toggleCustomDropdown, closeAllCustomDropdowns, openDropdowns } from './components/customSelect.js';
import { renderPreloader, syncPreloaderProgress } from './components/preloader.js';
import { renderBkashModal, bindBkashModal, openBkash, isBkashOpen } from './components/bkashModal.js';
import { normalizePhone } from './data/delivery.js';
import { delivery, loadDeliveryOptions, loadSlots } from './store/delivery.js';
import { api } from './api.js';
import { getFieldError, setFieldError, syncFieldError, shakeField, validateFields } from './formValidation.js';

const root = document.getElementById('root');

const CHECKOUT_FIELD_IDS = {
  email: 'checkout-email',
  phone: 'checkout-phone',
  recipientName: 'checkout-name',
  address: 'checkout-address',
  deliveryDate: 'checkout-date'
};

// Put the API's per-field messages next to the matching inputs
function showFieldErrors(fields, idMap) {
  let first = null;
  Object.entries(fields || {}).forEach(([name, message]) => {
    const el = document.getElementById(idMap[name]);
    if (!el) return;
    shakeField(el);
    setFieldError(el, message);
    first = first || el;
  });
  first?.focus();
}

// The order is confirmed (COD at once, bKash after payment): celebrate and refresh the emptied tray
function showOrderConfirmed(order) {
  confetti({
    disableForReducedMotion: true,
    particleCount: 80,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#785748', '#241913', '#f3bd7b', '#ffffff']
  });
  setOrderSuccessModal({
    orderId: order.number,
    date: order.date,
    timeWindow: order.timeWindow,
    method: order.method === 'COD' ? 'Cash on Delivery' : 'bKash (simulated)',
    trxId: order.trxId,
    email: order.email
  });
  state.giftNote = '';
  state.giftNoteDirty = false;
  loadCart();
  renderApp();
}

const AUTH_FIELD_IDS = {
  name: 'auth-fullname',
  email: 'auth-email',
  password: 'auth-password'
};

const PROFILE_FIELD_IDS = {
  name: 'profile-name',
  phone: 'profile-phone',
  city: 'profile-city',
  'address.recipientName': 'address-recipient',
  'address.street': 'address-street',
  'address.instructions': 'address-instructions'
};

// Sign in, sign up, request a reset link, or set a new password, depending on the auth card's mode
async function submitAuthForm() {
  if (authPending) return;
  const mode = accountMode;
  const value = id => document.getElementById(id)?.value.trim() || '';
  const email = value('auth-email');
  const password = document.getElementById('auth-password')?.value || '';
  const name = value('auth-fullname');

  // Busy straight away, on the live button: re-rendering now would clear what was typed.
  // The flag keeps it busy if something else re-renders meanwhile.
  setAuthPending(true);
  markBusy(document.querySelector('#auth-form button[type="submit"]'), AUTH_BUSY_LABELS[mode]);

  let result;
  try {
    if (mode === 'forgot') result = await requestPasswordReset(email);
    else if (mode === 'reset') result = await resetPassword(resetToken, password);
    else if (mode === 'signup') result = await signUp({ name, email, password, city: selectedCity });
    else result = await signIn(email, password);
  } catch (err) {
    setAuthPending(false);
    showToast(err.message);
    showFieldErrors(err.fields, AUTH_FIELD_IDS);
    return;
  }

  // Done before anything re-renders, so the button never sticks in its busy state
  setAuthPending(false);
  if (mode === 'forgot') {
    setResetLinkSentTo(email, result.demoResetToken);
  } else if (mode === 'reset') {
    setAccountMode('signin');
    setPrefillEmail(result.email);
    history.replaceState(null, '', '/account');
    showToast('Password updated. Please sign in with your new password.');
  } else {
    showToast(mode === 'signup' ? `Welcome to the Atelier, ${result.name}!` : `Welcome back, ${result.name}!`);
  }
  renderApp();
}

let placingOrder = false;

async function placeOrder() {
  if (placingOrder) return;
  placingOrder = true;
  try {
    if (state.giftNoteDirty) await saveGift('');
    const { order, payment } = await api.post('/orders', {
      email: checkoutFormData.email.trim(),
      phone: checkoutFormData.phone,
      recipientName: checkoutFormData.recipientName.trim(),
      zone: checkoutFormData.zone,
      address: checkoutFormData.address.trim(),
      instructions: checkoutFormData.instructions.trim(),
      deliveryDate: checkoutFormData.deliveryDate,
      timeWindow: checkoutFormData.timeWindow,
      paymentMethod: checkoutFormData.paymentMethod
    });
    if (payment) {
      openBkash(payment, order);
      renderApp();
    } else {
      showOrderConfirmed(order);
    }
  } catch (err) {
    showToast(err.message);
    showFieldErrors(err.fields, CHECKOUT_FIELD_IDS);
    // A full or closed slot may have changed since the page loaded
    if (err.code === 'slot_unavailable') loadSlots(checkoutFormData.deliveryDate).then(renderApp);
  } finally {
    placingOrder = false;
  }
}

// Every render replaces the DOM. A fresh <img> paints blank until it decodes, even
// from cache, which shows as a flash — so carry loaded images over into the new markup.
function takeLoadedImages() {
  const bySrc = new Map();
  root.querySelectorAll('img').forEach(img => {
    if (!img.complete || !img.naturalWidth) return;
    const src = img.getAttribute('src');
    if (!bySrc.has(src)) bySrc.set(src, []);
    bySrc.get(src).push(img);
  });
  return bySrc;
}

function reuseLoadedImages(bySrc) {
  root.querySelectorAll('img').forEach(fresh => {
    const old = bySrc.get(fresh.getAttribute('src'))?.shift();
    if (!old) return;
    // Take the new markup's attributes (class, alt…); src is unchanged so nothing reloads
    [...old.attributes].forEach(attr => { if (!fresh.hasAttribute(attr.name)) old.removeAttribute(attr.name); });
    [...fresh.attributes].forEach(attr => { if (old.getAttribute(attr.name) !== attr.value) old.setAttribute(attr.name, attr.value); });
    fresh.replaceWith(old);
  });
}

function renderApp() {
  let mainContent = '';
  switch (state.activePage) {
    case 'home':
      mainContent = renderHomeView();
      break;
    case 'menu':
      mainContent = renderMenuView();
      break;
    case 'cart':
      mainContent = renderCartView();
      break;
    case 'checkout':
      mainContent = renderCheckoutView();
      break;
    case 'account':
      mainContent = renderAccountView();
      break;
    case 'build-box':
      mainContent = renderBuildBoxView();
      break;
    case 'gallery':
      mainContent = renderGalleryView();
      break;
    case 'contact':
      mainContent = renderContactView();
      break;
    case 'track':
      mainContent = renderTrackView();
      break;
    case 'admin':
      mainContent = renderAdminView();
      break;
    case 'delivery':
    case 'allergens':
    case 'gifting':
    case 'masterclasses':
    case 'privacy':
    case 'terms':
      mainContent = renderInfoView(state.activePage);
      break;
    default:
      mainContent = renderHomeView();
  }

  // Re-rendering replaces the DOM; keep the focused field and caret where they were
  const active = document.activeElement;
  const focusId = active?.id && root.contains(active) ? active.id : null;
  const caret = focusId && typeof active.selectionStart === 'number' ? [active.selectionStart, active.selectionEnd] : null;

  const loadedImages = takeLoadedImages();
  root.innerHTML = `
    ${renderPreloader()}
    <div class="min-h-screen flex flex-col justify-between bg-[#fcf9f6] text-[#1b1c1a]">
      ${renderHeader()}
      <main class="w-full pt-20 flex-grow">
        ${mainContent}
      </main>
      ${renderFooter()}
      ${renderWishlistModal()}
      ${renderCartDrawer()}
      ${renderOrderSuccessModal()}
      ${renderBkashModal()}
      ${renderToast()}
    </div>
  `;
  reuseLoadedImages(loadedImages);

  attachEventHandlers();
  bindAdminHandlers(renderApp);
  // First visit to a console tab: fetch its data
  if (state.activePage === 'admin' && isStaff() && !adminState.loaded[adminState.tab] && !adminState.loading && !adminState.error) {
    loadAdminTab(renderApp);
  }
  if (focusId) {
    const el = document.getElementById(focusId);
    if (el) {
      el.focus({ preventScroll: true });
      if (caret) {
        try { el.setSelectionRange(caret[0], caret[1]); } catch { /* not a text field */ }
      }
    }
  }
  bindBkashModal({ rerender: renderApp, onPaid: showOrderConfirmed });
  document.body.classList.toggle('overflow-hidden', state.mobileMenuOpen || state.pageLoading || isBkashOpen() || cartDrawerOpen);
  syncPreloaderProgress();
}

function attachEventHandlers() {
  // Navigation elements
  document.querySelectorAll('[data-nav]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const target = el.getAttribute('data-nav');
      setCartDrawer(false); // leaving for another page (or the wishlist) closes the tray
      setSignedOut(null); // the signed-out screen is a one-time goodbye
      if (target === 'wishlist') {
        setWishlistModal(true);
        closeMobileMenu();
      } else {
        navigateTo(target);
      }
    });
  });

  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    const contactFields = [...contactForm.querySelectorAll('input, textarea')];
    contactForm.querySelectorAll('input, textarea, select').forEach(field => {
      field.addEventListener('input', () => {
        contactDraft[field.name] = field.value;
        syncFieldError(field);
      });
    });
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (contactSending || !validateFields(contactFields)) return;
      setContactStatus({ sending: true, sent: false });
      renderApp();
      try {
        await api.post('/enquiries', {
          name: contactDraft.name.trim(),
          email: contactDraft.email.trim(),
          topic: contactDraft.topic,
          message: contactDraft.message.trim()
        });
        clearContactDraft();
        setContactStatus({ sending: false, sent: true });
        renderApp();
      } catch (err) {
        setContactStatus({ sending: false });
        renderApp();
        showToast(err.message);
        showFieldErrors(err.fields, { name: 'contact-name', email: 'contact-email', message: 'contact-message' });
      }
    });
  }

  // Currency switcher (desktop bar + mobile panel share the same handler)
  document.querySelectorAll('[data-currency]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.currency = btn.getAttribute('data-currency');
      renderApp();
    });
  });

  // Mobile hamburger menu
  const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
  if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener('click', toggleMobileMenu);
  }
  const mobileMenuScrim = document.getElementById('mobile-menu-scrim');
  if (mobileMenuScrim) {
    mobileMenuScrim.addEventListener('click', closeMobileMenu);
  }

  // Tray drawer: the header bag opens it; close button or scrim dismisses it
  document.querySelectorAll('[data-open-cart]').forEach(btn => {
    btn.addEventListener('click', () => {
      setCartDrawer(true);
      closeMobileMenu();
      renderApp();
    });
  });
  ['close-cart-drawer-btn', 'cart-drawer-scrim'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', () => {
      setCartDrawer(false);
      renderApp();
    });
  });

  // Wishlist modal close
  const closeWishlist = document.getElementById('close-wishlist-btn');
  if (closeWishlist) {
    closeWishlist.addEventListener('click', () => {
      setWishlistModal(false);
      renderApp();
    });
  }
  const wishlistBrowseMenu = document.getElementById('wishlist-browse-menu');
  if (wishlistBrowseMenu) {
    wishlistBrowseMenu.addEventListener('click', () => {
      setWishlistModal(false);
      navigateTo('menu');
    });
  }

  // Wishlist toggle buttons
  document.querySelectorAll('[data-wishlist-id]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-wishlist-id');
      const product = cachedProduct(id) || state.wishlist.find(p => p.id === id);
      if (product) toggleWishlist(product);
    });
  });

  // Wishlist modal: move an item into the tray
  document.querySelectorAll('[data-move-wishlist-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-move-wishlist-id');
      const product = state.wishlist.find(p => p.id === id);
      if (!product) return;
      state.wishlist = state.wishlist.filter(w => w.id !== id);
      addToCart(product, 1);
    });
  });

  // Add to cart buttons
  document.querySelectorAll('[data-add-id]').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-add-id');
      const product = cachedProduct(id) || await fetchProduct(id).catch(() => null);
      if (product) {
        addToCart(product, 1);
        confetti({
          disableForReducedMotion: true,
          particleCount: 25,
          spread: 45,
          origin: { y: 0.8 },
          colors: ['#785748', '#241913', '#f3bd7b']
        });
      }
    });
  });

  // Cart quantity changes
  document.querySelectorAll('[data-qty-delta]').forEach(btn => {
    btn.addEventListener('click', () => {
      const delta = parseInt(btn.getAttribute('data-qty-delta'));
      const id = btn.getAttribute('data-cart-id');
      updateCartQuantity(id, delta);
    });
  });

  // Remove from cart
  document.querySelectorAll('[data-remove-cart-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-remove-cart-id');
      removeCartItem(id);
    });
  });

  // Gift note accordion
  const toggleAccordionBtn = document.getElementById('toggle-calligraphy-accordion');
  if (toggleAccordionBtn) {
    toggleAccordionBtn.addEventListener('click', () => {
      toggleGiftAccordion();
      renderApp();
    });
  }

  // Gift note textarea live update
  const giftTextarea = document.getElementById('gift-note-textarea');
  if (giftTextarea) {
    giftTextarea.addEventListener('input', (e) => {
      state.giftNote = e.target.value;
      state.giftNoteDirty = true;
      const preview = document.getElementById('live-gift-note-text');
      if (preview) {
        preview.textContent = `"${e.target.value || 'Your personal calligraphy message will appear here...'}"`;
      }
    });
  }

  // Gift note save
  const saveGiftBtn = document.getElementById('save-gift-note-btn');
  if (saveGiftBtn) {
    saveGiftBtn.addEventListener('click', () => {
      saveGift();
    });
  }

  // Ribbon selector in Cart
  document.querySelectorAll('[data-ribbon]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.ribbonColor = btn.getAttribute('data-ribbon');
      renderApp();
      saveGift('Ribbon colour updated');
    });
  });

  // Coupon handling in Cart
  const applyCouponBtn = document.getElementById('apply-coupon-btn');
  if (applyCouponBtn) {
    applyCouponBtn.addEventListener('click', () => {
      const input = document.getElementById('coupon-input');
      if (input) applyCoupon(input.value);
    });
  }
  const removeCouponBtn = document.getElementById('remove-coupon-btn');
  if (removeCouponBtn) {
    removeCouponBtn.addEventListener('click', () => {
      removeCoupon();
    });
  }

  // Catalog search input (results refresh after a short pause)
  document.getElementById('catalog-search')?.addEventListener('input', (e) => {
    setMenuFilter({ searchQuery: e.target.value });
  });

  const catalogSort = document.getElementById('catalog-sort');
  if (catalogSort) {
    catalogSort.addEventListener('change', (e) => {
      setMenuFilter({ sortBy: e.target.value });
      renderApp();
    });
  }

  const catalogFilterPanel = document.getElementById('catalog-filter-panel');
  if (catalogFilterPanel) {
    catalogFilterPanel.addEventListener('toggle', () => {
      setMenuFilter({ filtersOpen: catalogFilterPanel.open });
    });
  }

  document.querySelectorAll('[data-page]').forEach(button => {
    button.addEventListener('click', () => {
      setMenuFilter({ page: Number(button.getAttribute('data-page')) });
      renderApp();
      document.getElementById('catalog-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // Catalog category pills
  document.querySelectorAll('[data-cat]').forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-cat');
      setMenuFilter({ category: cat });
      renderApp();
    });
  });

  // Catalog flavor pills
  document.querySelectorAll('[data-flavor]').forEach(btn => {
    btn.addEventListener('click', () => {
      const flavor = btn.getAttribute('data-flavor');
      let flavors = [...menuFilterState.selectedFlavors];
      const idx = flavors.indexOf(flavor);
      if (idx > -1) {
        flavors.splice(idx, 1);
      } else {
        flavors.push(flavor);
      }
      setMenuFilter({ selectedFlavors: flavors });
      renderApp();
    });
  });

  // Catalog Budget filters
  document.querySelectorAll('input[name="budget-filter"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      setMenuFilter({ selectedBudget: e.target.value });
      renderApp();
    });
  });

  // Catalog Size filters
  document.querySelectorAll('input[name="size-filter"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      setMenuFilter({ selectedSize: e.target.value });
      renderApp();
    });
  });

  // Catalog Dietary checkboxes
  document.querySelectorAll('input[data-dietary]').forEach(cb => {
    cb.addEventListener('change', () => {
      const d = cb.getAttribute('data-dietary');
      let arr = [...menuFilterState.dietary];
      if (cb.checked) {
        if (!arr.includes(d)) arr.push(d);
      } else {
        arr = arr.filter(x => x !== d);
      }
      setMenuFilter({ dietary: arr });
      renderApp();
    });
  });

  // Reset filters
  const resetFilters = document.getElementById('reset-catalog-filters');
  if (resetFilters) {
    resetFilters.addEventListener('click', () => {
      resetMenuFilters();
      renderApp();
    });
  }
  const resetFiltersEmpty = document.getElementById('reset-catalog-filters-empty');
  if (resetFiltersEmpty) {
    resetFiltersEmpty.addEventListener('click', () => {
      resetMenuFilters();
      renderApp();
    });
  }

  // Checkout inputs
  const bindInput = (id, field) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', (e) => setCheckoutField(field, e.target.value));
    }
  };
  bindInput('checkout-email', 'email');
  bindInput('checkout-phone', 'phone');
  bindInput('checkout-name', 'recipientName');
  bindInput('checkout-zone', 'zone');
  bindInput('checkout-address', 'address');
  bindInput('checkout-instructions', 'instructions');
  bindInput('checkout-date', 'deliveryDate');
  // Each date has its own window availability
  document.getElementById('checkout-date')?.addEventListener('change', (e) => {
    loadSlots(e.target.value).then((slots) => {
      const chosen = slots.find(slot => slot.id === checkoutFormData.timeWindow);
      if (chosen && !chosen.available) {
        const open = slots.find(slot => slot.available);
        if (open) checkoutFormData.timeWindow = open.id;
      }
      renderApp();
    }).catch(err => showToast(err.message));
  });
  bindInput('checkout-timewindow', 'timeWindow');

  const checkoutFields = ['checkout-email', 'checkout-phone', 'checkout-name', 'checkout-address', 'checkout-date']
    .map(id => document.getElementById(id))
    .filter(Boolean);
  checkoutFields.forEach(field => field.addEventListener('input', () => syncFieldError(field)));

  const phoneInput = document.getElementById('checkout-phone');
  phoneInput?.addEventListener('blur', () => {
    phoneInput.value = normalizePhone(phoneInput.value);
    setCheckoutField('phone', phoneInput.value);
    syncFieldError(phoneInput);
  });

  // Checkout payment method
  document.querySelectorAll('[data-pay]').forEach(label => {
    label.addEventListener('click', () => {
      const method = label.getAttribute('data-pay');
      checkoutFormData.paymentMethod = method;
      renderApp();
    });
  });

  // Checkout voucher apply
  const checkoutApplyVoucher = document.getElementById('checkout-apply-voucher');
  if (checkoutApplyVoucher) {
    checkoutApplyVoucher.addEventListener('click', () => {
      const val = document.getElementById('checkout-voucher-input')?.value;
      applyCoupon(val);
    });
  }

  // Place order button
  const placeOrderBtn = document.getElementById('place-order-btn');
  if (placeOrderBtn) {
    placeOrderBtn.addEventListener('click', () => {
      if (state.cart.length === 0) {
        showToast('Your Atelier Tray is empty');
        return;
      }

      if (phoneInput) {
        phoneInput.value = normalizePhone(phoneInput.value);
        setCheckoutField('phone', phoneInput.value);
      }
      if (!validateFields(checkoutFields)) {
        showToast('Please complete the highlighted delivery details');
        return;
      }

      placeOrder();
    });
  }

  // Order success modal buttons
  const viewOrderVaultBtn = document.getElementById('view-order-vault-btn');
  if (viewOrderVaultBtn) {
    viewOrderVaultBtn.addEventListener('click', () => {
      const { orderId, email } = orderSuccessModal;
      setOrderSuccessModal(null);
      if (state.user) {
        setAccountTab('orders'); // land on the new order's tracking card
        loadMyOrders().then(renderApp);
        navigateTo('account');
      } else {
        prefillTrackLookup(orderId, email).then(renderApp);
        navigateTo('track');
      }
    });
  }
  const closeOrderSuccessBtn = document.getElementById('close-order-success-btn');
  if (closeOrderSuccessBtn) {
    closeOrderSuccessBtn.addEventListener('click', () => {
      setOrderSuccessModal(null);
      navigateTo('home');
    });
  }

  // Account auth tabs
  const tabSignin = document.getElementById('auth-tab-signin');
  const tabSignup = document.getElementById('auth-tab-signup');
  if (tabSignin) {
    tabSignin.addEventListener('click', () => {
      setAccountMode('signin');
      renderApp();
    });
  }
  if (tabSignup) {
    tabSignup.addEventListener('click', () => {
      setAccountMode('signup');
      renderApp();
    });
  }

  // Forgot / reset password navigation
  document.getElementById('auth-forgot-link')?.addEventListener('click', () => {
    setAccountMode('forgot');
    renderApp();
  });
  document.getElementById('auth-back-signin')?.addEventListener('click', () => {
    setAccountMode('signin');
    renderApp();
  });
  document.getElementById('auth-open-reset-link')?.addEventListener('click', () => {
    setResetEmail(resetLinkSentTo);
    setAccountMode('reset');
    renderApp();
  });

  // Auth form submit
  const authForm = document.getElementById('auth-form');
  if (authForm) {
    const passwordInput = document.getElementById('auth-password');
    const confirmPasswordInput = document.getElementById('auth-confirm-password');
    const passwordGuidance = document.getElementById('password-guidance');
    const visibilityToggle = document.getElementById('toggle-password-visibility');
    const strengthLabel = document.getElementById('password-strength-label');
    const strengthMeter = document.getElementById('password-strength-meter');
    const strengthFill = document.getElementById('password-strength-fill');
    const passwordRequirements = document.getElementById('password-requirements');
    const passwordAllMet = document.getElementById('password-all-met');

    visibilityToggle?.addEventListener('mousedown', (event) => event.preventDefault());
    visibilityToggle?.addEventListener('click', () => {
      if (!passwordInput) return;
      const isVisible = passwordInput.type === 'text';
      passwordInput.type = isVisible ? 'password' : 'text';
      visibilityToggle.setAttribute('aria-label', isVisible ? 'Show password' : 'Hide password');
      visibilityToggle.setAttribute('aria-pressed', String(!isVisible));
      const icon = visibilityToggle.querySelector('.material-symbols-outlined');
      if (icon) icon.textContent = isVisible ? 'visibility' : 'visibility_off';
      passwordInput.focus();
    });

    passwordInput?.addEventListener('focus', () => {
      passwordGuidance?.classList.add('is-open');
      passwordGuidance?.setAttribute('aria-hidden', 'false');
    });
    passwordInput?.addEventListener('blur', () => {
      passwordGuidance?.classList.remove('is-open');
      passwordGuidance?.setAttribute('aria-hidden', 'true');
    });

    const updatePasswordValidation = () => {
      if (!passwordInput || !confirmPasswordInput) return;

      const password = passwordInput.value;
      const rules = {
        length: password.length >= 8,
        lowercase: /[a-z]/.test(password),
        uppercase: /[A-Z]/.test(password),
        number: /\d/.test(password),
        symbol: /[^A-Za-z0-9]/.test(password)
      };
      const isStrong = Object.values(rules).every(Boolean);
      const strength = Object.values(rules).filter(Boolean).length;
      const strengthLevels = [
        { label: 'Password strength', level: 'empty' },
        { label: 'Weak', level: 'weak' },
        { label: 'Fair', level: 'fair' },
        { label: 'Fair', level: 'fair' },
        { label: 'Good', level: 'good' },
        { label: 'Strong', level: 'strong' }
      ];
      const currentStrength = strengthLevels[strength];

      if (strengthLabel) {
        strengthLabel.textContent = currentStrength.label;
        strengthLabel.dataset.strength = currentStrength.level;
      }
      if (strengthFill) {
        strengthFill.style.width = `${strength * 20}%`;
        strengthFill.dataset.strength = currentStrength.level;
      }
      if (strengthMeter) {
        strengthMeter.setAttribute('aria-valuenow', String(strength));
        strengthMeter.setAttribute('aria-valuetext', currentStrength.label);
      }
      passwordRequirements?.classList.toggle('is-complete', isStrong);
      if (passwordAllMet) passwordAllMet.hidden = !isStrong;

      Object.entries(rules).forEach(([rule, passes]) => {
        const item = authForm.querySelector(`[data-password-rule="${rule}"]`);
        if (!item) return;
        item.classList.toggle('is-valid', passes);
        item.dataset.valid = String(passes);
        const icon = item.querySelector('[data-password-rule-icon]');
        if (icon) icon.textContent = passes ? '✓' : '–';
      });

      passwordInput.setCustomValidity(password && !isStrong
        ? 'Password does not meet all requirements.'
        : '');
      const passwordsMatch = password === confirmPasswordInput.value;
      confirmPasswordInput.setCustomValidity(confirmPasswordInput.value && !passwordsMatch
        ? 'Passwords do not match.'
        : '');
    };

    passwordInput?.addEventListener('input', updatePasswordValidation);
    confirmPasswordInput?.addEventListener('input', updatePasswordValidation);

    const CONFIRM_CHECK_DELAY = 400;
    let confirmCheckTimer;

    const scheduleConfirmMatchCheck = () => {
      if (!passwordInput || !confirmPasswordInput) return;
      clearTimeout(confirmCheckTimer);
      confirmCheckTimer = setTimeout(() => {
        if (!confirmPasswordInput.value) return;
        const mismatch = confirmPasswordInput.value !== passwordInput.value;
        setFieldError(confirmPasswordInput, mismatch ? 'Passwords do not match.' : '');
      }, CONFIRM_CHECK_DELAY);
    };

    passwordInput?.addEventListener('input', scheduleConfirmMatchCheck);
    confirmPasswordInput?.addEventListener('input', scheduleConfirmMatchCheck);

    authForm.querySelectorAll('input').forEach((field) => {
      field.addEventListener('input', () => syncFieldError(field));
    });

    authForm.addEventListener('submit', (e) => {
      e.preventDefault();
      updatePasswordValidation();

      const confirmMismatch = !!(confirmPasswordInput && passwordInput
        && confirmPasswordInput.value
        && confirmPasswordInput.value !== passwordInput.value);

      if (confirmMismatch) confirmPasswordInput.setCustomValidity('Passwords do not match.');

      const invalidFields = [...authForm.querySelectorAll('input')]
        .filter((field) => !field.checkValidity());

      if (confirmMismatch && !invalidFields.includes(confirmPasswordInput)) {
        invalidFields.push(confirmPasswordInput);
      }

      if (invalidFields.length) {
        invalidFields.forEach((field) => {
          shakeField(field);
          setFieldError(field, field === confirmPasswordInput && confirmMismatch
            ? 'Passwords do not match.'
            : getFieldError(field));
        });
        invalidFields[0].focus();
        return;
      }

      authForm.querySelectorAll('input.is-invalid').forEach((field) => setFieldError(field, ''));
      submitAuthForm();
    });
  }

  // Guest order tracking
  const trackForm = document.getElementById('track-form');
  if (trackForm) {
    const trackFields = [...trackForm.querySelectorAll('input')];
    trackFields.forEach(field => field.addEventListener('input', () => syncFieldError(field)));
    trackForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateFields(trackFields)) return;
      setTrackLookup(
        document.getElementById('track-number').value.trim().toUpperCase(),
        document.getElementById('track-email').value.trim()
      ).then(renderApp);
    });
  }

  // Profile and saved address
  const profileForm = document.getElementById('profile-form');
  if (profileForm) {
    const profileFields = [...profileForm.querySelectorAll('input')];
    profileFields.forEach(field => field.addEventListener('input', () => syncFieldError(field)));
    const profilePhone = document.getElementById('profile-phone');
    profilePhone.addEventListener('blur', () => {
      profilePhone.value = normalizePhone(profilePhone.value);
    });

    profileForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      profilePhone.value = normalizePhone(profilePhone.value);
      if (!validateFields(profileFields)) return;
      const value = id => document.getElementById(id).value.trim();
      try {
        await updateProfile({
          name: value('profile-name'),
          phone: value('profile-phone'),
          city: value('profile-city'),
          address: {
            recipientName: value('address-recipient'),
            zoneId: value('address-zone'),
            windowId: value('address-window'),
            street: value('address-street'),
            instructions: value('address-instructions')
          }
        });
        showToast('Your details have been saved');
      } catch (err) {
        showToast(err.message);
        showFieldErrors(err.fields, PROFILE_FIELD_IDS);
      }
    });
  }

  // Customer cancels an order before production
  document.querySelectorAll('[data-cancel-order]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const number = btn.getAttribute('data-cancel-order');
      try {
        await cancelOrder(number);
        showToast(`Order ${number} cancelled`);
      } catch (err) {
        showToast(err.message);
      }
    });
  });

  // Sign out: the button stays busy until the server ends the session, then the goodbye screen shows
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      if (signingOut) return;
      const { name, email } = state.user;
      setSigningOut(true);
      renderApp();
      try {
        await signOut();
        setSignedOut({ name, email });
        setAccountTab('orders');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (err) {
        showToast(`Couldn't sign out: ${err.message}`);
      } finally {
        setSigningOut(false);
        renderApp();
      }
    });
  }
  const signedOutSignin = document.getElementById('signed-out-signin');
  if (signedOutSignin) {
    signedOutSignin.addEventListener('click', () => {
      setPrefillEmail(signedOut?.email || '');
      setSignedOut(null);
      setAccountMode('signin');
      renderApp();
    });
  }

  // Account tabs: orders / profile
  document.querySelectorAll('[data-account-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      setAccountTab(btn.getAttribute('data-account-tab'));
      renderApp();
    });
  });

  // Refresh order status on the tracking cards
  document.querySelectorAll('[data-refresh-orders]').forEach(btn => {
    btn.addEventListener('click', async () => {
      await whileBusy(btn, 'Refreshing…', loadMyOrders());
      renderApp();
    });
  });
  document.querySelectorAll('[data-refresh-track]').forEach(btn => {
    btn.addEventListener('click', async () => {
      await whileBusy(btn, 'Refreshing…', setTrackLookup(trackLookup.number, trackLookup.email));
      renderApp();
    });
  });

  // Build a Box size toggles
  document.querySelectorAll('[data-box-size]').forEach(btn => {
    btn.addEventListener('click', () => {
      const s = parseInt(btn.getAttribute('data-box-size'));
      setBoxSize(s);
      renderApp();
    });
  });

  // Build a Box flavor slot change
  document.querySelectorAll('.slot-select').forEach(sel => {
    sel.addEventListener('change', (e) => {
      const idx = parseInt(sel.getAttribute('data-slot-index'));
      setSlotFlavor(idx, e.target.value);
      renderApp();
    });
  });

  // Build a Box ribbon selector
  document.querySelectorAll('[data-box-ribbon]').forEach(btn => {
    btn.addEventListener('click', () => {
      boxConfig.ribbon = btn.getAttribute('data-box-ribbon');
      renderApp();
    });
  });

  // Build a Box wax seal checkbox
  const waxCheckbox = document.getElementById('box-wax-seal');
  if (waxCheckbox) {
    waxCheckbox.addEventListener('change', (e) => {
      boxConfig.waxSeal = e.target.checked;
    });
  }

  // Build a Box card message
  const cardInput = document.getElementById('box-card-input');
  if (cardInput) {
    cardInput.addEventListener('input', (e) => {
      boxConfig.cardMessage = e.target.value;
    });
  }

  // Custom Select Dropdowns Trigger Toggle
  document.querySelectorAll('[data-custom-select-trigger]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const selectId = btn.getAttribute('data-custom-select-trigger');
      toggleCustomDropdown(selectId);
      renderApp();
    });
  });

  // Custom Select Option Picked
  document.querySelectorAll('[data-custom-select-option]').forEach(opt => {
    opt.addEventListener('click', (e) => {
      e.stopPropagation();
      const selectId = opt.getAttribute('data-custom-select-option');
      const val = opt.getAttribute('data-option-value');

      if (selectId === 'checkout-zone') {
        checkoutFormData.zone = val;
        setCartZone(val);
      } else if (selectId === 'checkout-timewindow') {
        checkoutFormData.timeWindow = val;
      } else if (selectId === 'auth-city') {
        setSelectedCity(val);
      } else if (selectId.startsWith('slot-select-')) {
        const slotIdx = parseInt(selectId.replace('slot-select-', ''), 10);
        setSlotFlavor(slotIdx, val);
      }

      closeAllCustomDropdowns();
      renderApp();
    });
  });

  // Add custom box to tray (header button and sidebar button)
  document.querySelectorAll('#add-custom-box-btn, #add-custom-box-btn-sidebar').forEach(addBoxBtn => {
    addBoxBtn.addEventListener('click', () => {
      const boxItem = {
        id: 'custom-box-' + Date.now(),
        name: `Bespoke ${boxConfig.size}-Piece Tasting Box`,
        edition: 'Custom Curation',
        weight: `${boxConfig.size * 200}g • Hand-Tied`,
        price: boxConfig.size === 4 ? 35 : 50,
        priceUsd: boxConfig.size === 4 ? 35 : 50,
        priceBdt: boxConfig.size === 4 ? 1370 : 1980,
        boxConfig: { ...boxConfig, slots: boxConfig.slots.slice(0, boxConfig.size) },
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBJ7WdztIeHaC9RePnkPQi9E59oz7eXL-Xp90Y1cLrtgi4Ms48U7pI7Y2haSacEHaQZ7skBwbpcIMj102UYcMQXbipXwGglTe0Oe6q31QdKGRu7Gruf_vw2XI6X71quMrS17OFoGAwZtYyOjTH4Rlql6MfWoLhQmzX_V5xzF9btWryP9-dZdzwA0X1iLQIPg7SbkTCjVzEjvoKEoCfkcCELW4Ok2p4cPUjoLRSductNdZBcFlagSNarGw'
      };
      addToCart(boxItem, 1);
      confetti({
        disableForReducedMotion: true,
        particleCount: 40,
        spread: 60,
        origin: { y: 0.7 }
      });
      navigateTo('cart');
    });
  });
}

// Global click outside listener to close custom selects
window.addEventListener('click', (e) => {
  if (!e.target.closest('.custom-select-container')) {
    const hadOpenDropdown = openDropdowns.size > 0;
    closeAllCustomDropdowns();
    if (hadOpenDropdown) renderApp();
  }
});

// Close the mobile menu on Escape or when growing past the md breakpoint
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeMobileMenu();
    if (cartDrawerOpen) {
      setCartDrawer(false);
      renderApp();
    }
  }
});

window.addEventListener('resize', () => {
  if (window.matchMedia('(min-width: 768px)').matches) {
    closeMobileMenu();
  }
});


// Back/forward buttons: follow the path the browser moved to
window.addEventListener('popstate', () => {
  const page = pageFromLocation();
  if (page !== state.activePage) navigateTo(page);
});

// Subscribe to state updates
subscribe(() => {
  renderApp();
});

// Arriving from a (simulated) reset email: /account?reset=TOKEN
const linkToken = urlParams().get('reset');
if (linkToken) {
  setResetToken(linkToken);
  setAccountMode('reset');
}

// Initial mount, behind the load curtain, while the catalog loads
startPageLoad(FIRST_LOAD_MS);
renderApp();
Promise.all([loadFeatured(), loadBoxOptions()]).then(renderApp);
loadSession();
loadCart();
loadDeliveryOptions().then(renderApp).catch(err => showToast(err.message));
refreshCatalog();

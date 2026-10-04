export const state = {
  activePage: 'home', // 'home' | 'menu' | 'cart' | 'checkout' | 'account' | 'build-box' | 'gallery'
  currency: 'BDT', // 'BDT' (৳), 'USD' ($), 'EUR' (€)
  cart: [
    {
      id: 'cart-1',
      productId: 'classic-milanese',
      name: 'Single-Origin Espresso Tiramisu',
      edition: 'Signature Edition',
      subtitle: 'Bespoke Tin for 2 • 500g',
      priceEur: 42.00,
      priceUsd: 28.00,
      priceBdt: 1650,
      quantity: 1,
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBH7nNLeZzl4a7WhZFxmddgD0HImoENe_9NyNyT3K662J06v_RQBPdY1JIp4lkuxggCrKv1aKiJbDRHHlt-X1PRlPbHYHaa4Jf_reQvqlAQxwiTrFQzjCFi8T9un8JVpGPpSj639BYtFlfVh4p-xuLjRTNRKhujxQ-v0NoageTrQeGRBEt_h78Zr8GZ77vRcwvB8nvkUVMLjaOKTjy9dbvq98A2l8usHgB1g9gOSQUoJFvA3_hl_5WOfA'
    },
    {
      id: 'cart-2',
      productId: 'milanese-quartet',
      name: 'The Milanese Quartet Box',
      edition: 'Tasting Collection',
      subtitle: '4 Assorted Mini Tins • 800g',
      priceEur: 54.00,
      priceUsd: 42.00,
      priceBdt: 1370,
      quantity: 1,
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBJ7WdztIeHaC9RePnkPQi9E59oz7eXL-Xp90Y1cLrtgi4Ms48U7pI7Y2haSacEHaQZ7skBwbpcIMj102UYcMQXbipXwGglTe0Oe6q31QdKGRu7Gruf_vw2XI6X71quMrS17OFoGAwZtYyOjTH4Rlql6MfWoLhQmzX_V5xzF9btWryP9-dZdzwA0X1iLQIPg7SbkTCjVzEjvoKEoCfkcCELW4Ok2p4cPUjoLRSductNdZBcFlagSNarGw'
    }
  ],
  wishlist: ['classic-milanese'],
  coupon: {
    code: 'WELCOME10',
    percent: 10,
    applied: true
  },
  giftNote: 'With sweetest thoughts for your celebration, savor every artisanal layer.',
  ribbonColor: '#241913',
  selectedDeliveryZone: 'Gulshan / Banani (Chilled Express - ৳480 / $5.00)',
  deliveryFeeBdt: 480,
  deliveryFeeUsd: 5.00,
  deliveryFeeEur: 5.00,
  paymentMethod: 'bKash',
  user: null, // { name: 'Contessa Elena Vance', email: 'elena.vance@milano-atelier.it', city: 'Milano' }
  freeShippingThresholdBdt: 3500,
  freeShippingThresholdUsd: 85,
  toastMessage: null,
  toastTimeout: null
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

export function navigateTo(page) {
  state.activePage = page;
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

export function toggleWishlist(productId) {
  const index = state.wishlist.indexOf(productId);
  if (index > -1) {
    state.wishlist.splice(index, 1);
    showToast('Removed from atelier wishlist');
  } else {
    state.wishlist.push(productId);
    showToast('Saved to your private atelier wishlist');
  }
  notify();
}

export function addToCart(product, qty = 1) {
  const existing = state.cart.find(item => item.productId === product.id);
  if (existing) {
    existing.quantity += qty;
  } else {
    state.cart.push({
      id: 'cart-' + Date.now(),
      productId: product.id,
      name: product.name,
      edition: product.edition,
      subtitle: `${product.weight} • Artisanal Reserve`,
      priceEur: product.price,
      priceUsd: Math.round(product.price * 0.9),
      priceBdt: product.priceBdt || 1650,
      quantity: qty,
      image: product.image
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
  const clean = (code || '').trim().toUpperCase();
  if (clean === 'WELCOME10') {
    state.coupon = { code: 'WELCOME10', percent: 10, discountFixed: 0, applied: true };
    showToast('Coupon WELCOME10 applied! (10% discount)');
  } else if (clean === 'ESHA2025') {
    state.coupon = { code: 'ESHA2025', percent: 0, discountFixedBdt: 400, discountFixedUsd: 10, applied: true };
    showToast('Voucher ESHA2025 applied! ($10 / ৳400 off)');
  } else {
    showToast('Invalid voucher code. Try WELCOME10 or ESHA2025');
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

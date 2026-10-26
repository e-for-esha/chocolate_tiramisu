// Session, profile, wishlist and order history backed by the API.
import { api, query } from '../api.js';
import { state, notify, showToast, loadCart } from '../state.js';

export async function loadSession() {
  try {
    const { user } = await api.get('/auth/me');
    state.user = user;
    if (user) await Promise.all([loadWishlist(), loadMyOrders()]);
  } catch {
    state.user = null;
  }
  state.sessionLoading = false;
  notify();
}

// After sign-in: guest wishlist items move into the account, the tray was merged by the server
async function afterSignIn(user) {
  state.user = user;
  const guestWishlist = state.wishlist;
  for (const product of guestWishlist) {
    await api.post('/wishlist', { productId: product.id }).catch(() => {});
  }
  await Promise.all([loadWishlist(), loadMyOrders(), loadCart()]);
  notify();
}

export async function signIn(email, password) {
  const { user } = await api.post('/auth/signin', { email, password });
  await afterSignIn(user);
  return user;
}

export async function signUp(details) {
  const { user } = await api.post('/auth/signup', details);
  await afterSignIn(user);
  return user;
}

// Throws if the server didn't end the session, so we never show "signed out" while still signed in.
// The caller renders; the guest tray loads in the background.
export async function signOut() {
  await api.post('/auth/signout');
  state.user = null;
  state.wishlist = [];
  state.myOrders = [];
  loadCart();
}

export function requestPasswordReset(email) {
  return api.post('/auth/password/forgot', { email });
}

export function resetPassword(token, password) {
  return api.post('/auth/password/reset', { token, password });
}

export async function updateProfile(profile) {
  const { user } = await api.patch('/me', profile);
  state.user = user;
  notify();
  return user;
}

export async function loadMyOrders() {
  if (!state.user) {
    state.myOrders = [];
    return;
  }
  try {
    state.myOrders = (await api.get('/orders')).orders;
  } catch {
    state.myOrders = [];
  }
}

export async function cancelOrder(number) {
  const { order } = await api.post(`/orders/${encodeURIComponent(number)}/cancel`);
  await loadMyOrders();
  notify();
  return order;
}

export async function trackOrder(number, email) {
  const { order } = await api.get('/orders/track' + query({ number, email }));
  return order;
}

async function loadWishlist() {
  try {
    state.wishlist = (await api.get('/wishlist')).items;
  } catch {
    state.wishlist = [];
  }
}

// Guests keep a local wishlist; signed-in customers save it to their account
export async function toggleWishlist(product) {
  const saved = state.wishlist.some(p => p.id === product.id);
  if (!state.user) {
    state.wishlist = saved ? state.wishlist.filter(p => p.id !== product.id) : [...state.wishlist, product];
  } else {
    try {
      const data = saved
        ? await api.delete(`/wishlist/${encodeURIComponent(product.id)}`)
        : await api.post('/wishlist', { productId: product.id });
      state.wishlist = data.items;
    } catch (err) {
      showToast(err.message);
      return;
    }
  }
  showToast(saved ? 'Removed from atelier wishlist' : 'Saved to your private atelier wishlist');
  notify();
}

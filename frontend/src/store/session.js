// Signed-in user kept in localStorage until the backend session takes over (Phase 3).
const STORAGE_KEY = 'tiramisu.user';

export function loadUser() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveUser(user) {
  try {
    if (user) localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // storage unavailable; the session lasts for this visit only
  }
}

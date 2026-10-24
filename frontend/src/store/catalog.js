// Catalog data from the API, with a by-id cache for cart and wishlist lookups.
import { api, query } from '../api.js';

export const catalog = {
  items: [],
  page: 1,
  pageCount: 1,
  total: 0,
  loading: false,
  loaded: false,
  error: '',
  featured: [],
  boxOptions: null
};

const byId = new Map();
let requestSeq = 0;

function remember(products) {
  products.forEach(p => byId.set(p.id, p));
}

export function cachedProduct(id) {
  return byId.get(id) || null;
}

// filters: { searchQuery, category, selectedFlavors, selectedSize, selectedBudget, dietary, sortBy, page }
export async function loadCatalog(filters) {
  const seq = ++requestSeq;
  catalog.loading = true;
  catalog.error = '';
  try {
    const data = await api.get('/products' + query({
      q: filters.searchQuery.trim(),
      category: filters.category !== 'all' ? filters.category : '',
      flavors: filters.selectedFlavors,
      portion: filters.selectedSize !== 'all' ? filters.selectedSize : '',
      budget: filters.selectedBudget !== 'all' ? filters.selectedBudget : '',
      dietary: filters.dietary,
      sort: filters.sortBy,
      page: filters.page
    }));
    if (seq !== requestSeq) return; // a newer search already started
    remember(data.items);
    Object.assign(catalog, {
      items: data.items,
      page: data.page,
      pageCount: data.pageCount,
      total: data.total,
      loaded: true
    });
  } catch (err) {
    if (seq === requestSeq) catalog.error = err.message;
  } finally {
    if (seq === requestSeq) catalog.loading = false;
  }
}

export async function loadFeatured() {
  try {
    const data = await api.get('/products/featured');
    remember(data.items);
    catalog.featured = data.items;
  } catch {
    catalog.featured = [];
  }
}

export async function loadBoxOptions() {
  try {
    catalog.boxOptions = await api.get('/box/options');
  } catch (err) {
    catalog.error = err.message;
  }
}

export async function fetchProduct(id) {
  if (byId.has(id)) return byId.get(id);
  const data = await api.get(`/products/${encodeURIComponent(id)}`);
  remember([data.product]);
  return data.product;
}

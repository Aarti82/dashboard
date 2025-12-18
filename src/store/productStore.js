/**
 * Products Store (Zustand)
 * 
 * This store manages:
 * - Products list data with pagination
 * - Search and category filtering
 * - Single product details
 * - Categories list
 * - Client-side caching
 * 
 * CACHING STRATEGY:
 * -----------------
 * Why caching is useful:
 * 1. Product lists rarely change frequently - perfect for caching
 * 2. Reduces API calls when users navigate between list and detail views
 * 3. Categories are static - cached indefinitely during session
 * 4. Instant navigation back to previously viewed pages
 * 
 * Implementation:
 * - Cache product lists with composite key (page_limit_search_category)
 * - Cache individual products by ID
 * - Cache categories list (longer TTL since rarely changes)
 * - 5-minute TTL for lists, 10-minute for individual products
 */

import { create } from 'zustand';
import {
  getProducts,
  searchProducts,
  getProductsByCategory,
  getCategories,
  getProductById,
} from '@/services/api';

// Cache TTL
const LIST_CACHE_TTL = 5 * 60 * 1000; // 5 minutes
const PRODUCT_CACHE_TTL = 10 * 60 * 1000; // 10 minutes
const CATEGORY_CACHE_TTL = 30 * 60 * 1000; // 30 minutes

const useProductStore = create((set, get) => ({
  // State
  products: [],
  currentProduct: null,
  categories: [],
  total: 0,
  page: 0,
  limit: 12,
  searchQuery: '',
  selectedCategory: '',
  isLoading: false,
  error: null,

  // Cache storage
  cache: {
    lists: {},
    products: {},
    categories: { data: null, timestamp: null },
  },

  // Actions

  /**
   * Generate cache key for list queries
   */
  getCacheKey: (page, limit, search, category) => 
    `${page}_${limit}_${search || 'none'}_${category || 'all'}`,

  /**
   * Check if cache entry is valid
   */
  isCacheValid: (timestamp, ttl = LIST_CACHE_TTL) => {
    return timestamp && (Date.now() - timestamp) < ttl;
  },

  /**
   * Fetch products with pagination, search, and category filter
   * Uses cache if available and valid
   */
  fetchProducts: async (page = 0, limit = 12, search = '', category = '') => {
    const { cache, getCacheKey, isCacheValid } = get();
    const cacheKey = getCacheKey(page, limit, search, category);

    // Check cache first
    const cached = cache.lists[cacheKey];
    if (cached && isCacheValid(cached.timestamp)) {
      set({
        products: cached.data.products,
        total: cached.data.total,
        page,
        limit,
        searchQuery: search,
        selectedCategory: category,
      });
      return;
    }

    set({ isLoading: true, error: null });

    try {
      const skip = page * limit;
      let data;

      // Determine which API to call based on filters
      if (search) {
        data = await searchProducts(search, limit, skip);
      } else if (category) {
        data = await getProductsByCategory(category, limit, skip);
      } else {
        data = await getProducts(limit, skip);
      }

      // Update cache
      const newCache = {
        ...cache,
        lists: {
          ...cache.lists,
          [cacheKey]: {
            data: { products: data.products, total: data.total },
            timestamp: Date.now(),
          },
        },
      };

      set({
        products: data.products,
        total: data.total,
        page,
        limit,
        searchQuery: search,
        selectedCategory: category,
        isLoading: false,
        cache: newCache,
      });
    } catch (error) {
      set({
        isLoading: false,
        error: error.message || 'Failed to fetch products',
      });
    }
  },

  /**
   * Fetch all categories
   * Cached with longer TTL since categories rarely change
   */
  fetchCategories: async () => {
    const { cache, isCacheValid } = get();

    // Check cache first
    if (cache.categories.data && isCacheValid(cache.categories.timestamp, CATEGORY_CACHE_TTL)) {
      set({ categories: cache.categories.data });
      return;
    }

    try {
      const categories = await getCategories();
      
      const newCache = {
        ...cache,
        categories: {
          data: categories,
          timestamp: Date.now(),
        },
      };

      set({ categories, cache: newCache });
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  },

  /**
   * Fetch single product by ID
   * Uses cache if available and valid
   */
  fetchProductById: async (id) => {
    const { cache, isCacheValid } = get();

    // Check cache first
    const cached = cache.products[id];
    if (cached && isCacheValid(cached.timestamp, PRODUCT_CACHE_TTL)) {
      set({ currentProduct: cached.data, isLoading: false });
      return cached.data;
    }

    set({ isLoading: true, error: null, currentProduct: null });

    try {
      const product = await getProductById(id);

      // Update cache
      const newCache = {
        ...cache,
        products: {
          ...cache.products,
          [id]: { data: product, timestamp: Date.now() },
        },
      };

      set({
        currentProduct: product,
        isLoading: false,
        cache: newCache,
      });

      return product;
    } catch (error) {
      set({
        isLoading: false,
        error: error.message || 'Failed to fetch product',
      });
      return null;
    }
  },

  /**
   * Update filters
   */
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSelectedCategory: (category) => set({ selectedCategory: category }),
  setPage: (page) => set({ page }),
  setLimit: (limit) => set({ limit }),

  /**
   * Clear current product
   */
  clearCurrentProduct: () => set({ currentProduct: null }),

  /**
   * Clear all cache
   */
  clearCache: () => set({
    cache: {
      lists: {},
      products: {},
      categories: { data: null, timestamp: null },
    },
  }),

  /**
   * Clear error
   */
  clearError: () => set({ error: null }),
}));

export default useProductStore;

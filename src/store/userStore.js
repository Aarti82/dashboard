/**
 * Users Store (Zustand)
 * 
 * This store manages:
 * - Users list data with pagination
 * - Search functionality
 * - Single user details
 * - Client-side caching to reduce API calls
 * 
 * CACHING STRATEGY:
 * -----------------
 * Why caching is useful:
 * 1. Reduces redundant API calls when navigating back to lists
 * 2. Improves perceived performance with instant data display
 * 3. Reduces server load and bandwidth usage
 * 4. Provides better UX during network latency
 * 
 * Implementation:
 * - Cache users list with pagination key (page_limit_search)
 * - Cache individual user details by ID
 * - Cache has 5-minute TTL to ensure data freshness
 * - Cache is invalidated on explicit refresh
 */

import { create } from 'zustand';
import { getUsers, searchUsers, getUserById } from '@/services/api';

// Cache TTL: 5 minutes
const CACHE_TTL = 5 * 60 * 1000;

const useUserStore = create((set, get) => ({
  // State
  users: [],
  currentUser: null,
  total: 0,
  page: 0,
  limit: 10,
  searchQuery: '',
  isLoading: false,
  error: null,
  
  // Cache storage
  cache: {
    lists: {}, // { cacheKey: { data, timestamp } }
    users: {}, // { id: { data, timestamp } }
  },

  // Actions

  /**
   * Generate cache key for list queries
   */
  getCacheKey: (page, limit, search) => `${page}_${limit}_${search || 'all'}`,

  /**
   * Check if cache entry is valid
   */
  isCacheValid: (timestamp) => {
    return timestamp && (Date.now() - timestamp) < CACHE_TTL;
  },

  /**
   * Fetch users with pagination and optional search
   * Uses cache if available and valid
   */
  fetchUsers: async (page = 0, limit = 10, search = '') => {
    const { cache, getCacheKey, isCacheValid } = get();
    const cacheKey = getCacheKey(page, limit, search);
    
    // Check cache first
    const cached = cache.lists[cacheKey];
    if (cached && isCacheValid(cached.timestamp)) {
      set({
        users: cached.data.users,
        total: cached.data.total,
        page,
        limit,
        searchQuery: search,
      });
      return;
    }

    set({ isLoading: true, error: null });

    try {
      const skip = page * limit;
      const data = search
        ? await searchUsers(search, limit, skip)
        : await getUsers(limit, skip);

      // Update cache
      const newCache = {
        ...cache,
        lists: {
          ...cache.lists,
          [cacheKey]: {
            data: { users: data.users, total: data.total },
            timestamp: Date.now(),
          },
        },
      };

      set({
        users: data.users,
        total: data.total,
        page,
        limit,
        searchQuery: search,
        isLoading: false,
        cache: newCache,
      });
    } catch (error) {
      set({
        isLoading: false,
        error: error.message || 'Failed to fetch users',
      });
    }
  },

  /**
   * Fetch single user by ID
   * Uses cache if available and valid
   */
  fetchUserById: async (id) => {
    const { cache, isCacheValid } = get();
    
    // Check cache first
    const cached = cache.users[id];
    if (cached && isCacheValid(cached.timestamp)) {
      set({ currentUser: cached.data, isLoading: false });
      return cached.data;
    }

    set({ isLoading: true, error: null, currentUser: null });

    try {
      const user = await getUserById(id);

      // Update cache
      const newCache = {
        ...cache,
        users: {
          ...cache.users,
          [id]: { data: user, timestamp: Date.now() },
        },
      };

      set({
        currentUser: user,
        isLoading: false,
        cache: newCache,
      });

      return user;
    } catch (error) {
      set({
        isLoading: false,
        error: error.message || 'Failed to fetch user',
      });
      return null;
    }
  },

  /**
   * Update search query
   */
  setSearchQuery: (query) => set({ searchQuery: query }),

  /**
   * Update pagination
   */
  setPage: (page) => set({ page }),
  setLimit: (limit) => set({ limit }),

  /**
   * Clear current user
   */
  clearCurrentUser: () => set({ currentUser: null }),

  /**
   * Clear all cache (force fresh data)
   */
  clearCache: () => set({ cache: { lists: {}, users: {} } }),

  /**
   * Clear error
   */
  clearError: () => set({ error: null }),
}));

export default useUserStore;

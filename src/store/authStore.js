/**
 * Authentication Store (Zustand)
 * 
 * WHY ZUSTAND?
 * ------------
 * 1. Simplicity: Minimal boilerplate compared to Redux - no actions, reducers, or providers needed
 * 2. Small footprint: ~1KB bundle size vs Redux's ~7KB
 * 3. Built-in async support: No need for middleware like redux-thunk or redux-saga
 * 4. TypeScript friendly: Excellent type inference out of the box
 * 5. Persistence: Easy localStorage integration with persist middleware
 * 6. Perfect for small-medium apps: Doesn't require the complexity of Redux for this scale
 * 
 * This store manages:
 * - User authentication state
 * - JWT token storage
 * - Login/logout actions
 * - Persist state to localStorage for session persistence
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { loginUser as apiLogin, getCurrentUser } from '@/services/api';

const useAuthStore = create(
  persist(
    (set, get) => ({
      // State
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // Actions
      
      /**
       * Login user with credentials
       * Calls DummyJSON auth API and stores token
       */
      login: async (username, password) => {
        set({ isLoading: true, error: null });
        
        try {
          const data = await apiLogin(username, password);
          
          set({
            user: {
              id: data.id,
              username: data.username,
              email: data.email,
              firstName: data.firstName,
              lastName: data.lastName,
              image: data.image,
            },
            token: data.accessToken,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
          
          return { success: true };
        } catch (error) {
          set({
            isLoading: false,
            error: error.message || 'Login failed',
            isAuthenticated: false,
          });
          return { success: false, error: error.message };
        }
      },

      /**
       * Logout user and clear state
       */
      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null,
        });
      },

      /**
       * Refresh user data from API
       */
      refreshUser: async () => {
        const { token } = get();
        if (!token) return;

        try {
          const userData = await getCurrentUser(token);
          set({ user: userData });
        } catch (error) {
          // Token might be expired, logout user
          get().logout();
        }
      },

      /**
       * Clear any error messages
       */
      clearError: () => set({ error: null }),

      /**
       * Check if user session is valid
       */
      checkAuth: () => {
        const { token, isAuthenticated } = get();
        return !!(token && isAuthenticated);
      },
    }),
    {
      name: 'auth-storage', // localStorage key
      storage: createJSONStorage(() => localStorage),
      // Only persist these fields
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

export default useAuthStore;

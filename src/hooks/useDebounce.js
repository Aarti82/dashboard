/**
 * useDebounce Hook
 * 
 * Debouncing is a performance optimization technique that delays
 * the execution of a function until a certain amount of time has
 * passed since the last call. This is particularly useful for:
 * 
 * 1. Search inputs - prevents API calls on every keystroke
 * 2. Window resize handlers
 * 3. Form validation
 * 4. Any frequently triggered events
 * 
 * Performance benefit: Reduces unnecessary API calls and re-renders
 */

import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * useDebounce - Debounces a value
 * @param {any} value - Value to debounce
 * @param {number} delay - Delay in milliseconds
 * @returns {any} Debounced value
 */
export function useDebounce(value, delay = 500) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}

/**
 * useDebouncedCallback - Debounces a callback function
 * @param {Function} callback - Function to debounce
 * @param {number} delay - Delay in milliseconds
 * @returns {Function} Debounced callback
 * 
 * Usage:
 * const debouncedSearch = useDebouncedCallback((query) => {
 *   fetchSearchResults(query);
 * }, 500);
 */
export function useDebouncedCallback(callback, delay = 500) {
  const timeoutRef = useRef(null);
  const callbackRef = useRef(callback);

  // Update callback ref when callback changes
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const debouncedCallback = useCallback(
    (...args) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        callbackRef.current(...args);
      }, delay);
    },
    [delay]
  );

  return debouncedCallback;
}

export default useDebounce;

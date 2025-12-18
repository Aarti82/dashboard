/**
 * API Service Layer
 * Centralized API calls to DummyJSON endpoints
 * 
 * This service handles all HTTP requests to the backend API,
 * providing a clean abstraction layer for data fetching.
 */

const BASE_URL = 'https://dummyjson.com';

/**
 * Generic fetch wrapper with error handling
 */
async function fetchAPI(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'API request failed');
    }

    return await response.json();
  } catch (error) {
    console.error(`API Error [${endpoint}]:`, error);
    throw error;
  }
}

// ============================================
// Authentication API
// ============================================

/**
 * Login user with credentials
 * @param {string} username 
 * @param {string} password 
 * @returns {Promise<Object>} User data with token
 */
export async function loginUser(username, password) {
  return fetchAPI('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password, expiresInMins: 60 }),
  });
}

/**
 * Get current authenticated user
 * @param {string} token 
 * @returns {Promise<Object>} User data
 */
export async function getCurrentUser(token) {
  return fetchAPI('/auth/me', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

// ============================================
// Users API
// ============================================

/**
 * Get paginated list of users
 * @param {number} limit - Items per page
 * @param {number} skip - Items to skip
 * @returns {Promise<Object>} Users list with pagination info
 */
export async function getUsers(limit = 10, skip = 0) {
  return fetchAPI(`/users?limit=${limit}&skip=${skip}&select=id,firstName,lastName,email,gender,phone,company,image`);
}

/**
 * Search users by query
 * @param {string} query - Search term
 * @param {number} limit 
 * @param {number} skip 
 * @returns {Promise<Object>} Filtered users list
 */
export async function searchUsers(query, limit = 10, skip = 0) {
  return fetchAPI(`/users/search?q=${encodeURIComponent(query)}&limit=${limit}&skip=${skip}`);
}

/**
 * Get single user by ID
 * @param {number} id - User ID
 * @returns {Promise<Object>} User details
 */
export async function getUserById(id) {
  return fetchAPI(`/users/${id}`);
}

// ============================================
// Products API
// ============================================

/**
 * Get paginated list of products
 * @param {number} limit 
 * @param {number} skip 
 * @returns {Promise<Object>} Products list with pagination info
 */
export async function getProducts(limit = 10, skip = 0) {
  return fetchAPI(`/products?limit=${limit}&skip=${skip}`);
}

/**
 * Search products by query
 * @param {string} query 
 * @param {number} limit 
 * @param {number} skip 
 * @returns {Promise<Object>} Filtered products list
 */
export async function searchProducts(query, limit = 10, skip = 0) {
  return fetchAPI(`/products/search?q=${encodeURIComponent(query)}&limit=${limit}&skip=${skip}`);
}

/**
 * Get products by category
 * @param {string} category 
 * @param {number} limit 
 * @param {number} skip 
 * @returns {Promise<Object>} Products in category
 */
export async function getProductsByCategory(category, limit = 10, skip = 0) {
  return fetchAPI(`/products/category/${encodeURIComponent(category)}?limit=${limit}&skip=${skip}`);
}

/**
 * Get all product categories
 * @returns {Promise<Array>} List of categories
 */
export async function getCategories() {
  return fetchAPI('/products/categories');
}

/**
 * Get single product by ID
 * @param {number} id 
 * @returns {Promise<Object>} Product details
 */
export async function getProductById(id) {
  return fetchAPI(`/products/${id}`);
}

export default {
  loginUser,
  getCurrentUser,
  getUsers,
  searchUsers,
  getUserById,
  getProducts,
  searchProducts,
  getProductsByCategory,
  getCategories,
  getProductById,
};

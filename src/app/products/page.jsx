'use client';

/**
 * Products List Page
 * 
 * Features:
 * - Paginated product grid
 * - Search functionality
 * - Category filter dropdown
 * - Responsive grid layout
 * - Loading states with skeletons
 * 
 * Performance optimizations:
 * - useCallback for event handlers
 * - useMemo for computed values
 * - API-side pagination
 * - Caching via Zustand store
 */

import { useEffect, useCallback, useMemo } from 'react';
import {
  Box,
  Container,
  Typography,
  TextField,
  InputAdornment,
  Pagination,
  Stack,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
} from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import ProductCard, { ProductCardSkeleton } from '@/components/ProductCard';
import useProductStore from '@/store/productStore';
import { useDebouncedCallback } from '@/hooks/useDebounce';

function ProductsContent() {
  const {
    products,
    categories,
    total,
    page,
    limit,
    searchQuery,
    selectedCategory,
    isLoading,
    error,
    fetchProducts,
    fetchCategories,
    setSearchQuery,
    setSelectedCategory,
    setLimit,
    clearError,
  } = useProductStore();

  // Fetch categories on mount
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Fetch products on mount and when filters change
  useEffect(() => {
    fetchProducts(page, limit, searchQuery, selectedCategory);
  }, [page, limit, searchQuery, selectedCategory, fetchProducts]);

  // Calculate total pages
  const totalPages = useMemo(() => Math.ceil(total / limit), [total, limit]);

  // Debounced search handler
  const debouncedSearch = useDebouncedCallback((value) => {
    setSearchQuery(value);
    // Clear category when searching
    if (value) {
      setSelectedCategory('');
    }
    fetchProducts(0, limit, value, '');
  }, 500);

  // Handle search input
  const handleSearchChange = useCallback(
    (e) => {
      debouncedSearch(e.target.value);
    },
    [debouncedSearch]
  );

  // Handle category change
  const handleCategoryChange = useCallback(
    (e) => {
      const category = e.target.value;
      setSelectedCategory(category);
      // Clear search when selecting category
      setSearchQuery('');
      fetchProducts(0, limit, '', category);
    },
    [limit, setSelectedCategory, setSearchQuery, fetchProducts]
  );

  // Handle page change
  const handlePageChange = useCallback(
    (event, newPage) => {
      fetchProducts(newPage - 1, limit, searchQuery, selectedCategory);
    },
    [limit, searchQuery, selectedCategory, fetchProducts]
  );

  // Handle limit change
  const handleLimitChange = useCallback(
    (e) => {
      const newLimit = e.target.value;
      setLimit(newLimit);
      fetchProducts(0, newLimit, searchQuery, selectedCategory);
    },
    [searchQuery, selectedCategory, setLimit, fetchProducts]
  );

  // Clear all filters
  const handleClearFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory('');
    fetchProducts(0, limit, '', '');
  }, [limit, setSearchQuery, setSelectedCategory, fetchProducts]);

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: 'background.default' }}>
      <Navbar />

      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Products
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Browse and manage product catalog
          </Typography>
        </Box>

        {/* Error Alert */}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={clearError}>
            {error}
          </Alert>
        )}

        {/* Search and Filters */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{ mb: 3 }}
          alignItems={{ sm: 'center' }}
          flexWrap="wrap"
        >
          <TextField
            placeholder="Search products..."
            defaultValue={searchQuery}
            onChange={handleSearchChange}
            sx={{ flexGrow: 1, minWidth: 200 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action" />
                </InputAdornment>
              ),
            }}
          />

          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>Category</InputLabel>
            <Select
              value={selectedCategory}
              label="Category"
              onChange={handleCategoryChange}
            >
              <MenuItem value="">All Categories</MenuItem>
              {categories.map((cat) => (
                <MenuItem key={cat.slug} value={cat.slug}>
                  {cat.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 100 }}>
            <InputLabel>Per Page</InputLabel>
            <Select
              value={limit}
              label="Per Page"
              onChange={handleLimitChange}
            >
              <MenuItem value={8}>8</MenuItem>
              <MenuItem value={12}>12</MenuItem>
              <MenuItem value={24}>24</MenuItem>
              <MenuItem value={48}>48</MenuItem>
            </Select>
          </FormControl>
        </Stack>

        {/* Active filters */}
        {(searchQuery || selectedCategory) && (
          <Box sx={{ mb: 2 }}>
            <Typography
              variant="body2"
              color="primary"
              sx={{ cursor: 'pointer', textDecoration: 'underline' }}
              onClick={handleClearFilters}
            >
              Clear all filters
            </Typography>
          </Box>
        )}

        {/* Results count */}
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          {isLoading ? 'Loading...' : `Showing ${products.length} of ${total} products`}
        </Typography>

        {/* Products Grid */}
        <Grid container spacing={3}>
          {isLoading
            ? // Loading skeletons
              [...Array(limit)].map((_, index) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={`skeleton-${index}`}>
                  <ProductCardSkeleton />
                </Grid>
              ))
            : // Product cards
              products.map((product) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={product.id}>
                  <ProductCard product={product} />
                </Grid>
              ))}
        </Grid>

        {/* Empty state */}
        {!isLoading && products.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No products found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Try adjusting your search or filter criteria
            </Typography>
          </Box>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
            <Pagination
              count={totalPages}
              page={page + 1}
              onChange={handlePageChange}
              color="primary"
              showFirstButton
              showLastButton
              disabled={isLoading}
            />
          </Box>
        )}
      </Container>
    </Box>
  );
}

export default function ProductsPage() {
  return (
    <ProtectedRoute>
      <ProductsContent />
    </ProtectedRoute>
  );
}

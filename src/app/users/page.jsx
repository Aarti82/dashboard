'use client';

/**
 * Users List Page
 * 
 * Features:
 * - Paginated user list
 * - Search functionality
 * - Responsive design (table on desktop, cards on mobile)
 * - Loading states
 * - Error handling
 * 
 * Performance optimizations:
 * - useCallback for event handlers
 * - useMemo for computed values
 * - API-side pagination (not loading all data)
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
} from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import UserTable from '@/components/UserTable';
import useUserStore from '@/store/userStore';
import { useDebouncedCallback } from '@/hooks/useDebounce';

function UsersContent() {
  const {
    users,
    total,
    page,
    limit,
    searchQuery,
    isLoading,
    error,
    fetchUsers,
    setSearchQuery,
    setLimit,
    clearError,
  } = useUserStore();

  // Fetch users on mount and when pagination/search changes
  useEffect(() => {
    fetchUsers(page, limit, searchQuery);
  }, [page, limit, searchQuery, fetchUsers]);

  // Calculate total pages
  const totalPages = useMemo(() => Math.ceil(total / limit), [total, limit]);

  // Debounced search handler to prevent excessive API calls
  const debouncedSearch = useDebouncedCallback((value) => {
    setSearchQuery(value);
    // Reset to first page on search
    fetchUsers(0, limit, value);
  }, 500);

  // Handle search input
  const handleSearchChange = useCallback(
    (e) => {
      debouncedSearch(e.target.value);
    },
    [debouncedSearch]
  );

  // Handle page change
  const handlePageChange = useCallback(
    (event, newPage) => {
      // MUI Pagination is 1-indexed, our API is 0-indexed
      fetchUsers(newPage - 1, limit, searchQuery);
    },
    [limit, searchQuery, fetchUsers]
  );

  // Handle limit change
  const handleLimitChange = useCallback(
    (e) => {
      const newLimit = e.target.value;
      setLimit(newLimit);
      // Reset to first page when changing limit
      fetchUsers(0, newLimit, searchQuery);
    },
    [searchQuery, setLimit, fetchUsers]
  );

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: 'background.default' }}>
      <Navbar />

      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Users
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage and view all user accounts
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
          justifyContent="space-between"
        >
          <TextField
            placeholder="Search users by name..."
            defaultValue={searchQuery}
            onChange={handleSearchChange}
            sx={{ flexGrow: 1, maxWidth: { sm: 400 } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action" />
                </InputAdornment>
              ),
            }}
          />

          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Per Page</InputLabel>
            <Select
              value={limit}
              label="Per Page"
              onChange={handleLimitChange}
            >
              <MenuItem value={5}>5</MenuItem>
              <MenuItem value={10}>10</MenuItem>
              <MenuItem value={20}>20</MenuItem>
              <MenuItem value={50}>50</MenuItem>
            </Select>
          </FormControl>
        </Stack>

        {/* Results count */}
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {isLoading ? 'Loading...' : `Showing ${users.length} of ${total} users`}
        </Typography>

        {/* Users Table */}
        <UserTable users={users} isLoading={isLoading} />

        {/* Pagination */}
        {totalPages > 1 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
            <Pagination
              count={totalPages}
              page={page + 1} // Convert 0-indexed to 1-indexed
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

export default function UsersPage() {
  return (
    <ProtectedRoute>
      <UsersContent />
    </ProtectedRoute>
  );
}

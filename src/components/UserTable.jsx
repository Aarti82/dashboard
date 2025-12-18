'use client';

/**
 * UserTable Component
 * 
 * Displays users in a responsive table format.
 * Features:
 * - Responsive design (card view on mobile)
 * - Row click navigation to user details
 * - Loading state
 * 
 * Performance: Uses React.memo and useCallback for optimizations
 */

import { memo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Avatar,
  Box,
  Typography,
  Skeleton,
  Card,
  CardContent,
  Stack,
  Chip,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Email as EmailIcon,
  Phone as PhoneIcon,
  Business as BusinessIcon,
} from '@mui/icons-material';

// Memoized table row component
const UserTableRow = memo(function UserTableRow({ user, onClick }) {
  return (
    <TableRow
      hover
      onClick={() => onClick(user.id)}
      sx={{ cursor: 'pointer', '&:last-child td': { border: 0 } }}
    >
      <TableCell>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar src={user.image} alt={user.firstName}>
            {user.firstName?.[0]}
          </Avatar>
          <Box>
            <Typography variant="body2" fontWeight="medium">
              {user.firstName} {user.lastName}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              ID: {user.id}
            </Typography>
          </Box>
        </Box>
      </TableCell>
      <TableCell>{user.email}</TableCell>
      <TableCell>
        <Chip
          label={user.gender}
          size="small"
          color={user.gender === 'male' ? 'info' : 'secondary'}
          variant="outlined"
        />
      </TableCell>
      <TableCell>{user.phone}</TableCell>
      <TableCell>{user.company?.name || 'N/A'}</TableCell>
    </TableRow>
  );
});

// Memoized mobile card component
const UserCard = memo(function UserCard({ user, onClick }) {
  return (
    <Card
      onClick={() => onClick(user.id)}
      sx={{
        cursor: 'pointer',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: 3,
        },
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Avatar src={user.image} alt={user.firstName} sx={{ width: 56, height: 56 }}>
            {user.firstName?.[0]}
          </Avatar>
          <Box>
            <Typography variant="h6" fontWeight="medium">
              {user.firstName} {user.lastName}
            </Typography>
            <Chip
              label={user.gender}
              size="small"
              color={user.gender === 'male' ? 'info' : 'secondary'}
              variant="outlined"
            />
          </Box>
        </Box>

        <Stack spacing={1}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <EmailIcon fontSize="small" color="action" />
            <Typography variant="body2" color="text.secondary" noWrap>
              {user.email}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <PhoneIcon fontSize="small" color="action" />
            <Typography variant="body2" color="text.secondary">
              {user.phone}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <BusinessIcon fontSize="small" color="action" />
            <Typography variant="body2" color="text.secondary">
              {user.company?.name || 'N/A'}
            </Typography>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
});

// Loading skeleton for table
const TableSkeleton = memo(function TableSkeleton() {
  return (
    <TableBody>
      {[...Array(5)].map((_, index) => (
        <TableRow key={index}>
          <TableCell>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Skeleton variant="circular" width={40} height={40} />
              <Box>
                <Skeleton width={120} />
                <Skeleton width={60} />
              </Box>
            </Box>
          </TableCell>
          <TableCell><Skeleton width={180} /></TableCell>
          <TableCell><Skeleton width={60} /></TableCell>
          <TableCell><Skeleton width={100} /></TableCell>
          <TableCell><Skeleton width={100} /></TableCell>
        </TableRow>
      ))}
    </TableBody>
  );
});

// Loading skeleton for cards
const CardSkeleton = memo(function CardSkeleton() {
  return (
    <Stack spacing={2}>
      {[...Array(3)].map((_, index) => (
        <Card key={index}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <Skeleton variant="circular" width={56} height={56} />
              <Box>
                <Skeleton width={150} height={28} />
                <Skeleton width={60} height={24} />
              </Box>
            </Box>
            <Stack spacing={1}>
              <Skeleton width="80%" />
              <Skeleton width="60%" />
              <Skeleton width="70%" />
            </Stack>
          </CardContent>
        </Card>
      ))}
    </Stack>
  );
});

const UserTable = memo(function UserTable({ users, isLoading }) {
  const router = useRouter();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const handleUserClick = useCallback((id) => {
    router.push(`/users/${id}`);
  }, [router]);

  // Mobile card view
  if (isMobile) {
    if (isLoading) {
      return <CardSkeleton />;
    }

    if (!users?.length) {
      return (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary">No users found</Typography>
        </Paper>
      );
    }

    return (
      <Stack spacing={2}>
        {users.map((user) => (
          <UserCard key={user.id} user={user} onClick={handleUserClick} />
        ))}
      </Stack>
    );
  }

  // Desktop table view
  return (
    <TableContainer component={Paper} elevation={1}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell sx={{ fontWeight: 'bold' }}>User</TableCell>
            <TableCell sx={{ fontWeight: 'bold' }}>Email</TableCell>
            <TableCell sx={{ fontWeight: 'bold' }}>Gender</TableCell>
            <TableCell sx={{ fontWeight: 'bold' }}>Phone</TableCell>
            <TableCell sx={{ fontWeight: 'bold' }}>Company</TableCell>
          </TableRow>
        </TableHead>
        {isLoading ? (
          <TableSkeleton />
        ) : (
          <TableBody>
            {users?.length > 0 ? (
              users.map((user) => (
                <UserTableRow key={user.id} user={user} onClick={handleUserClick} />
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                  <Typography color="text.secondary">No users found</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        )}
      </Table>
    </TableContainer>
  );
});

export default UserTable;

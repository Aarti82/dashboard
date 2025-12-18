'use client';

import { useEffect, useState, useMemo, memo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Skeleton,
  Avatar,
  Stack,
  Divider,
} from '@mui/material';
import {
  People as PeopleIcon,
  Inventory as ProductsIcon,
  Category as CategoryIcon,
  ArrowForward as ArrowIcon,
} from '@mui/icons-material';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import useAuthStore from '@/store/authStore';
import { getUsers, getProducts, getCategories } from '@/services/api';

/* ---------------- KPI CARD ---------------- */

const StatCard = memo(function StatCard({
  title,
  value,
  icon,
  isLoading,
  onClick,
}) {
  return (
    <Card
      onClick={onClick}
      sx={{
        height: '100%',
        borderRadius: 3,
        cursor: onClick ? 'pointer' : 'default',
        boxShadow: '0 8px 24px rgba(0,0,0,0.04)',
        transition: 'all 0.2s ease',
        '&:hover': onClick
          ? {
              transform: 'translateY(-4px)',
              boxShadow: '0 16px 32px rgba(0,0,0,0.08)',
            }
          : {},
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Stack spacing={2}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <Typography
              variant="body2"
              color="text.secondary"
              fontWeight={500}
            >
              {title}
            </Typography>
            <Avatar
              sx={{
                bgcolor: 'grey.100',
                color: 'grey.800',
                width: 48,
                height: 48,
              }}
            >
              {icon}
            </Avatar>
          </Stack>

          {isLoading ? (
            <Skeleton width={100} height={42} />
          ) : (
            <Typography variant="h4" fontWeight={700}>
              {value}
            </Typography>
          )}

          {onClick && (
            <Button
              size="small"
              endIcon={<ArrowIcon />}
              sx={{ alignSelf: 'flex-start', px: 0 }}
            >
              View details
            </Button>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
});

/* ---------------- DASHBOARD ---------------- */

function DashboardContent() {
  const router = useRouter();
  const { user } = useAuthStore();

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProducts: 0,
    totalCategories: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const [usersData, productsData, categoriesData] =
          await Promise.all([
            getUsers(1, 0),
            getProducts(1, 0),
            getCategories(),
          ]);

        setStats({
          totalUsers: usersData.total,
          totalProducts: productsData.total,
          totalCategories: categoriesData.length,
        });
      } finally {
        setIsLoading(false);
      }
    }

    fetchStats();
  }, []);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Welcome';
    if (hour < 18) return 'Welcome';
    return 'Welcome';
  }, []);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#fafafa' }}>
      <Navbar />

      <Container maxWidth="xl" sx={{ py: 4 }}>
        {/* HEADER */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" fontWeight={700}>
            {greeting}, {user?.firstName || 'Admin'} 
          </Typography>
          <Typography color="text.secondary">
            Track your platform performance and activity
          </Typography>
        </Box>

        {/* KPI GRID */}
        <Grid container spacing={3} sx={{ mb: 5 }}>
          <Grid item xs={12} md={4}>
            <StatCard
              title="Total Users"
              value={stats.totalUsers.toLocaleString()}
              icon={<PeopleIcon />}
              isLoading={isLoading}
              onClick={() => router.push('/users')}
            />
          </Grid>

          <Grid item xs={12} md={4}>
            <StatCard
              title="Total Products"
              value={stats.totalProducts.toLocaleString()}
              icon={<ProductsIcon />}
              isLoading={isLoading}
              onClick={() => router.push('/products')}
            />
          </Grid>

          <Grid item xs={12} md={4}>
            <StatCard
              title="Categories"
              value={stats.totalCategories.toLocaleString()}
              icon={<CategoryIcon />}
              isLoading={isLoading}
            />
          </Grid>
        </Grid>

        {/* QUICK ACTIONS */}
        <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
          Quick Actions
        </Typography>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card
              sx={{
                borderRadius: 3,
                boxShadow: '0 8px 24px rgba(0,0,0,0.04)',
              }}
            >
              <CardContent>
                <Stack
                  direction="row"
                  spacing={3}
                  alignItems="center"
                >
                  <Avatar
                    sx={{
                      bgcolor: 'grey.100',
                      color: 'grey.900',
                      width: 56,
                      height: 56,
                    }}
                  >
                    <PeopleIcon />
                  </Avatar>

                  <Box flex={1}>
                    <Typography fontWeight={600}>
                      Manage Users
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                    >
                      View, edit and manage user accounts
                    </Typography>
                  </Box>

                  <Button
                    variant="outlined"
                    onClick={() => router.push('/users')}
                  >
                    Open
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card
              sx={{
                borderRadius: 3,
                boxShadow: '0 8px 24px rgba(0,0,0,0.04)',
              }}
            >
              <CardContent>
                <Stack
                  direction="row"
                  spacing={3}
                  alignItems="center"
                >
                  <Avatar
                    sx={{
                      bgcolor: 'grey.100',
                      color: 'grey.900',
                      width: 56,
                      height: 56,
                    }}
                  >
                    <ProductsIcon />
                  </Avatar>

                  <Box flex={1}>
                    <Typography fontWeight={600}>
                      Browse Products
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                    >
                      Explore catalog and categories
                    </Typography>
                  </Box>

                  <Button
                    variant="outlined"
                    onClick={() => router.push('/products')}
                  >
                    Open
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* FOOTER INFO */}
        <Card
          sx={{
            mt: 6,
            borderRadius: 3,
            boxShadow: '0 8px 24px rgba(0,0,0,0.04)',
          }}
        >
          <CardContent>
            <Typography fontWeight={700} gutterBottom>
              Dashboard Overview
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Typography color="text.secondary">
              This dashboard gives you a real-time overview of users,
              products and categories with quick navigation actions.
            </Typography>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}

/* ---------------- PAGE ---------------- */

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}

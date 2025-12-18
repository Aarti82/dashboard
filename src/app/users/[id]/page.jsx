'use client';

/**
 * Single User Detail Page
 * 
 * Displays comprehensive user information including:
 * - Personal details
 * - Contact information
 * - Company details
 * - Address
 * - Bank information
 * 
 * Features:
 * - Back navigation
 * - Loading skeleton
 * - Error handling
 * - Responsive layout
 */

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  Avatar,
  Button,
  Chip,
  Skeleton,
  Stack,
  Divider,
  Alert,
  Paper,
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
  Business as BusinessIcon,
  School as EducationIcon,
  AccountBalance as BankIcon,
  Cake as BirthdayIcon,
  Bloodtype as BloodIcon,
} from '@mui/icons-material';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import useUserStore from '@/store/userStore';

// Info item component
function InfoItem({ icon, label, value }) {
  if (!value) return null;
  
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 2 }}>
      <Box sx={{ color: 'primary.main', mt: 0.5 }}>{icon}</Box>
      <Box>
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>
        <Typography variant="body1">{value}</Typography>
      </Box>
    </Box>
  );
}

// Section component
function Section({ title, children }) {
  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Typography variant="h6" fontWeight="bold" gutterBottom>
          {title}
        </Typography>
        <Divider sx={{ mb: 2 }} />
        {children}
      </CardContent>
    </Card>
  );
}

// Loading skeleton
function UserDetailSkeleton() {
  return (
    <Box>
      {/* Header skeleton */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <Skeleton variant="circular" width={120} height={120} />
          <Box sx={{ flexGrow: 1 }}>
            <Skeleton width={200} height={40} />
            <Skeleton width={150} />
            <Skeleton width={100} />
          </Box>
        </Box>
      </Paper>

      {/* Content skeleton */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Skeleton width={150} height={30} sx={{ mb: 2 }} />
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} width="80%" height={50} sx={{ mb: 1 }} />
              ))}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Skeleton width={150} height={30} sx={{ mb: 2 }} />
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} width="80%" height={50} sx={{ mb: 1 }} />
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

function UserDetailContent() {
  const params = useParams();
  const router = useRouter();
  const { currentUser: user, isLoading, error, fetchUserById, clearCurrentUser } = useUserStore();

  useEffect(() => {
    if (params.id) {
      fetchUserById(params.id);
    }

    // Cleanup on unmount
    return () => clearCurrentUser();
  }, [params.id, fetchUserById, clearCurrentUser]);

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: 'background.default' }}>
      <Navbar />

      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Back button */}
        <Button
          startIcon={<BackIcon />}
          onClick={() => router.push('/users')}
          sx={{ mb: 3 }}
        >
          Back to Users
        </Button>

        {/* Error state */}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* Loading state */}
        {isLoading && <UserDetailSkeleton />}

        {/* User details */}
        {!isLoading && user && (
          <>
            {/* Header */}
            <Paper sx={{ p: 3, mb: 3 }}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={3}
                alignItems={{ xs: 'center', sm: 'flex-start' }}
              >
                <Avatar
                  src={user.image}
                  alt={user.firstName}
                  sx={{
                    width: 120,
                    height: 120,
                    border: '4px solid',
                    borderColor: 'primary.main',
                  }}
                >
                  {user.firstName?.[0]}
                </Avatar>
                <Box sx={{ textAlign: { xs: 'center', sm: 'left' } }}>
                  <Typography variant="h4" fontWeight="bold" gutterBottom>
                    {user.firstName} {user.lastName}
                  </Typography>
                  <Typography variant="body1" color="text.secondary" gutterBottom>
                    @{user.username}
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    <Chip
                      label={user.gender}
                      size="small"
                      color={user.gender === 'male' ? 'info' : 'secondary'}
                    />
                    <Chip label={`Age: ${user.age}`} size="small" variant="outlined" />
                    {user.bloodGroup && (
                      <Chip
                        icon={<BloodIcon />}
                        label={user.bloodGroup}
                        size="small"
                        variant="outlined"
                        color="error"
                      />
                    )}
                  </Stack>
                </Box>
              </Stack>
            </Paper>

            <Grid container spacing={3}>
              {/* Contact Information */}
              <Grid item xs={12} md={6}>
                <Section title="Contact Information">
                  <InfoItem
                    icon={<EmailIcon />}
                    label="Email"
                    value={user.email}
                  />
                  <InfoItem
                    icon={<PhoneIcon />}
                    label="Phone"
                    value={user.phone}
                  />
                  <InfoItem
                    icon={<BirthdayIcon />}
                    label="Birthday"
                    value={user.birthDate}
                  />
                </Section>

                {/* Company */}
                {user.company && (
                  <Section title="Company">
                    <InfoItem
                      icon={<BusinessIcon />}
                      label="Company Name"
                      value={user.company.name}
                    />
                    <InfoItem
                      icon={<BusinessIcon />}
                      label="Department"
                      value={user.company.department}
                    />
                    <InfoItem
                      icon={<BusinessIcon />}
                      label="Title"
                      value={user.company.title}
                    />
                  </Section>
                )}
              </Grid>

              <Grid item xs={12} md={6}>
                {/* Address */}
                {user.address && (
                  <Section title="Address">
                    <InfoItem
                      icon={<LocationIcon />}
                      label="Street"
                      value={user.address.address}
                    />
                    <InfoItem
                      icon={<LocationIcon />}
                      label="City"
                      value={`${user.address.city}, ${user.address.state} ${user.address.postalCode}`}
                    />
                    <InfoItem
                      icon={<LocationIcon />}
                      label="Country"
                      value={user.address.country}
                    />
                  </Section>
                )}

                {/* Education */}
                {user.university && (
                  <Section title="Education">
                    <InfoItem
                      icon={<EducationIcon />}
                      label="University"
                      value={user.university}
                    />
                  </Section>
                )}

                {/* Bank */}
                {user.bank && (
                  <Section title="Bank Information">
                    <InfoItem
                      icon={<BankIcon />}
                      label="Card Type"
                      value={user.bank.cardType}
                    />
                    <InfoItem
                      icon={<BankIcon />}
                      label="Card Number"
                      value={`**** **** **** ${user.bank.cardNumber?.slice(-4)}`}
                    />
                    <InfoItem
                      icon={<BankIcon />}
                      label="Currency"
                      value={user.bank.currency}
                    />
                  </Section>
                )}
              </Grid>
            </Grid>
          </>
        )}

        {/* Not found state */}
        {!isLoading && !user && !error && (
          <Alert severity="info">User not found</Alert>
        )}
      </Container>
    </Box>
  );
}

export default function UserDetailPage() {
  return (
    <ProtectedRoute>
      <UserDetailContent />
    </ProtectedRoute>
  );
}

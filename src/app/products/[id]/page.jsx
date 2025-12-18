'use client';

/**
 * Single Product Detail Page
 * 
 * Displays comprehensive product information including:
 * - Image carousel/gallery
 * - Product details (price, rating, stock)
 * - Description
 * - Specifications
 * - Reviews
 * 
 * Features:
 * - Back navigation
 * - Image gallery with thumbnails
 * - Loading skeleton
 * - Responsive layout
 */

import { useEffect, useState, useCallback, memo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Chip,
  Skeleton,
  Rating,
  Divider,
  Alert,
  Paper,
  Stack,
  IconButton,
  Table,
  TableBody,
  TableRow,
  TableCell,
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  ChevronLeft as PrevIcon,
  ChevronRight as NextIcon,
  LocalOffer as DiscountIcon,
  Inventory as StockIcon,
  Category as CategoryIcon,
  StarRate as RatingIcon,
} from '@mui/icons-material';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import useProductStore from '@/store/productStore';

// Image gallery component
const ImageGallery = memo(function ImageGallery({ images, title }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  }, [images.length]);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  }, [images.length]);

  const handleThumbnailClick = useCallback((index) => {
    setCurrentIndex(index);
  }, []);

  if (!images?.length) return null;

  return (
    <Box>
      {/* Main image */}
      <Paper
        sx={{
          position: 'relative',
          height: { xs: 300, md: 400 },
          backgroundColor: 'grey.100',
          mb: 2,
          overflow: 'hidden',
        }}
      >
        <Image
          src={images[currentIndex]}
          alt={`${title} - Image ${currentIndex + 1}`}
          fill
          style={{ objectFit: 'contain' }}
          sizes="(max-width: 900px) 100vw, 50vw"
          priority
        />

        {/* Navigation arrows */}
        {images.length > 1 && (
          <>
            <IconButton
              onClick={handlePrev}
              sx={{
                position: 'absolute',
                left: 8,
                top: '50%',
                transform: 'translateY(-50%)',
                backgroundColor: 'background.paper',
                '&:hover': { backgroundColor: 'background.paper' },
              }}
            >
              <PrevIcon />
            </IconButton>
            <IconButton
              onClick={handleNext}
              sx={{
                position: 'absolute',
                right: 8,
                top: '50%',
                transform: 'translateY(-50%)',
                backgroundColor: 'background.paper',
                '&:hover': { backgroundColor: 'background.paper' },
              }}
            >
              <NextIcon />
            </IconButton>
          </>
        )}

        {/* Image counter */}
        <Box
          sx={{
            position: 'absolute',
            bottom: 8,
            right: 8,
            backgroundColor: 'rgba(0,0,0,0.6)',
            color: 'white',
            px: 1,
            py: 0.5,
            borderRadius: 1,
            fontSize: '0.75rem',
          }}
        >
          {currentIndex + 1} / {images.length}
        </Box>
      </Paper>

      {/* Thumbnails */}
      {images.length > 1 && (
        <Stack direction="row" spacing={1} sx={{ overflowX: 'auto', pb: 1 }}>
          {images.map((img, index) => (
            <Paper
              key={index}
              onClick={() => handleThumbnailClick(index)}
              sx={{
                width: 64,
                height: 64,
                flexShrink: 0,
                cursor: 'pointer',
                overflow: 'hidden',
                border: currentIndex === index ? 2 : 1,
                borderColor: currentIndex === index ? 'primary.main' : 'divider',
                position: 'relative',
              }}
            >
              <Image
                src={img}
                alt={`Thumbnail ${index + 1}`}
                fill
                style={{ objectFit: 'cover' }}
                sizes="64px"
              />
            </Paper>
          ))}
        </Stack>
      )}
    </Box>
  );
});

// Loading skeleton
function ProductDetailSkeleton() {
  return (
    <Grid container spacing={4}>
      <Grid item xs={12} md={6}>
        <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 2 }} />
        <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} variant="rectangular" width={64} height={64} />
          ))}
        </Stack>
      </Grid>
      <Grid item xs={12} md={6}>
        <Skeleton width="40%" height={30} />
        <Skeleton width="80%" height={48} sx={{ my: 1 }} />
        <Skeleton width="60%" height={30} sx={{ mb: 2 }} />
        <Skeleton width="50%" height={40} sx={{ mb: 2 }} />
        <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2 }} />
      </Grid>
    </Grid>
  );
}

function ProductDetailContent() {
  const params = useParams();
  const router = useRouter();
  const {
    currentProduct: product,
    isLoading,
    error,
    fetchProductById,
    clearCurrentProduct,
  } = useProductStore();

  useEffect(() => {
    if (params.id) {
      fetchProductById(params.id);
    }

    return () => clearCurrentProduct();
  }, [params.id, fetchProductById, clearCurrentProduct]);

  // Calculate discounted price
  const discountedPrice =
    product?.discountPercentage > 0
      ? product.price * (1 - product.discountPercentage / 100)
      : product?.price;

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: 'background.default' }}>
      <Navbar />

      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Back button */}
        <Button
          startIcon={<BackIcon />}
          onClick={() => router.push('/products')}
          sx={{ mb: 3 }}
        >
          Back to Products
        </Button>

        {/* Error state */}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* Loading state */}
        {isLoading && <ProductDetailSkeleton />}

        {/* Product details */}
        {!isLoading && product && (
          <Grid container spacing={4}>
            {/* Image gallery */}
            <Grid item xs={12} md={6}>
              <ImageGallery images={product.images} title={product.title} />
            </Grid>

            {/* Product info */}
            <Grid item xs={12} md={6}>
              {/* Category */}
              <Chip
                icon={<CategoryIcon />}
                label={product.category}
                size="small"
                variant="outlined"
                sx={{ mb: 2 }}
              />

              {/* Title */}
              <Typography variant="h4" fontWeight="bold" gutterBottom>
                {product.title}
              </Typography>

              {/* Brand */}
              {product.brand && (
                <Typography variant="subtitle1" color="text.secondary" gutterBottom>
                  by {product.brand}
                </Typography>
              )}

              {/* Rating */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <Rating value={product.rating} precision={0.1} readOnly />
                <Typography variant="body2" color="text.secondary">
                  ({product.rating?.toFixed(1)})
                </Typography>
              </Box>

              {/* Price */}
              <Box sx={{ mb: 3 }}>
                {product.discountPercentage > 0 ? (
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Typography variant="h4" color="primary.main" fontWeight="bold">
                      ${discountedPrice?.toFixed(2)}
                    </Typography>
                    <Typography
                      variant="h6"
                      color="text.secondary"
                      sx={{ textDecoration: 'line-through' }}
                    >
                      ${product.price?.toFixed(2)}
                    </Typography>
                    <Chip
                      icon={<DiscountIcon />}
                      label={`${Math.round(product.discountPercentage)}% OFF`}
                      color="error"
                      size="small"
                    />
                  </Stack>
                ) : (
                  <Typography variant="h4" color="primary.main" fontWeight="bold">
                    ${product.price?.toFixed(2)}
                  </Typography>
                )}
              </Box>

              {/* Stock */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                <StockIcon color={product.stock > 10 ? 'success' : 'warning'} />
                <Typography
                  variant="body1"
                  color={product.stock > 10 ? 'success.main' : 'warning.main'}
                >
                  {product.stock > 10
                    ? `In Stock (${product.stock} available)`
                    : `Only ${product.stock} left in stock`}
                </Typography>
              </Box>

              <Divider sx={{ my: 3 }} />

              {/* Description */}
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Description
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph>
                {product.description}
              </Typography>

              {/* Specifications */}
              <Card sx={{ mt: 3 }}>
                <CardContent>
                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    Specifications
                  </Typography>
                  <Table size="small">
                    <TableBody>
                      {product.brand && (
                        <TableRow>
                          <TableCell sx={{ fontWeight: 'bold' }}>Brand</TableCell>
                          <TableCell>{product.brand}</TableCell>
                        </TableRow>
                      )}
                      <TableRow>
                        <TableCell sx={{ fontWeight: 'bold' }}>Category</TableCell>
                        <TableCell>{product.category}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 'bold' }}>SKU</TableCell>
                        <TableCell>{product.sku || `SKU-${product.id}`}</TableCell>
                      </TableRow>
                      {product.weight && (
                        <TableRow>
                          <TableCell sx={{ fontWeight: 'bold' }}>Weight</TableCell>
                          <TableCell>{product.weight} g</TableCell>
                        </TableRow>
                      )}
                      {product.dimensions && (
                        <TableRow>
                          <TableCell sx={{ fontWeight: 'bold' }}>Dimensions</TableCell>
                          <TableCell>
                            {product.dimensions.width} x {product.dimensions.height} x{' '}
                            {product.dimensions.depth} cm
                          </TableCell>
                        </TableRow>
                      )}
                      {product.warrantyInformation && (
                        <TableRow>
                          <TableCell sx={{ fontWeight: 'bold' }}>Warranty</TableCell>
                          <TableCell>{product.warrantyInformation}</TableCell>
                        </TableRow>
                      )}
                      {product.shippingInformation && (
                        <TableRow>
                          <TableCell sx={{ fontWeight: 'bold' }}>Shipping</TableCell>
                          <TableCell>{product.shippingInformation}</TableCell>
                        </TableRow>
                      )}
                      {product.returnPolicy && (
                        <TableRow>
                          <TableCell sx={{ fontWeight: 'bold' }}>Return Policy</TableCell>
                          <TableCell>{product.returnPolicy}</TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              {/* Reviews */}
              {product.reviews?.length > 0 && (
                <Card sx={{ mt: 3 }}>
                  <CardContent>
                    <Typography variant="h6" fontWeight="bold" gutterBottom>
                      Reviews ({product.reviews.length})
                    </Typography>
                    <Stack spacing={2}>
                      {product.reviews.map((review, index) => (
                        <Paper key={index} sx={{ p: 2 }} variant="outlined">
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                            <Typography variant="subtitle2" fontWeight="bold">
                              {review.reviewerName}
                            </Typography>
                            <Rating value={review.rating} size="small" readOnly />
                          </Box>
                          <Typography variant="body2" color="text.secondary">
                            {review.comment}
                          </Typography>
                          <Typography variant="caption" color="text.disabled">
                            {new Date(review.date).toLocaleDateString()}
                          </Typography>
                        </Paper>
                      ))}
                    </Stack>
                  </CardContent>
                </Card>
              )}
            </Grid>
          </Grid>
        )}

        {/* Not found state */}
        {!isLoading && !product && !error && (
          <Alert severity="info">Product not found</Alert>
        )}
      </Container>
    </Box>
  );
}

export default function ProductDetailPage() {
  return (
    <ProtectedRoute>
      <ProductDetailContent />
    </ProtectedRoute>
  );
}

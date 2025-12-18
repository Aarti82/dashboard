'use client';

/**
 * ProductCard Component
 * 
 * Displays product information in a card format.
 * Features:
 * - Product image with fallback
 * - Price and rating display
 * - Category chip
 * - Discount badge
 * - Click to navigate to details
 * 
 * Performance: Uses React.memo to prevent unnecessary re-renders
 */

import { memo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import {
  Card,
  CardContent,
  CardMedia,
  Typography,
  Box,
  Chip,
  Rating,
  Skeleton,
  Stack,
} from '@mui/material';
import { LocalOffer as DiscountIcon } from '@mui/icons-material';

const ProductCard = memo(function ProductCard({ product }) {
  const router = useRouter();

  const handleClick = useCallback(() => {
    router.push(`/products/${product.id}`);
  }, [router, product.id]);

  const discountedPrice = product.discountPercentage
    ? product.price * (1 - product.discountPercentage / 100)
    : product.price;

  return (
    <Card
      onClick={handleClick}
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        cursor: 'pointer',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: 4,
        },
        position: 'relative',
      }}
    >
      {/* Discount badge */}
      {product.discountPercentage > 0 && (
        <Chip
          icon={<DiscountIcon />}
          label={`${Math.round(product.discountPercentage)}% OFF`}
          color="error"
          size="small"
          sx={{
            position: 'absolute',
            top: 8,
            right: 8,
            zIndex: 1,
          }}
        />
      )}

      {/* Product image */}
      <Box
        sx={{
          position: 'relative',
          height: 200,
          backgroundColor: 'grey.100',
          overflow: 'hidden',
        }}
      >
        <Image
          src={product.thumbnail || product.images?.[0] || '/placeholder.png'}
          alt={product.title}
          fill
          style={{ objectFit: 'contain' }}
          sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw"
        />
      </Box>

      <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Category */}
        <Chip
          label={product.category}
          size="small"
          variant="outlined"
          sx={{ alignSelf: 'flex-start', mb: 1 }}
        />

        {/* Title */}
        <Typography
          variant="subtitle1"
          component="h3"
          fontWeight="medium"
          sx={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            mb: 1,
            minHeight: 48,
          }}
        >
          {product.title}
        </Typography>

        {/* Rating */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
          <Rating value={product.rating} precision={0.5} size="small" readOnly />
          <Typography variant="body2" color="text.secondary">
            ({product.rating?.toFixed(1)})
          </Typography>
        </Box>

        {/* Price */}
        <Box sx={{ mt: 'auto' }}>
          {product.discountPercentage > 0 ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="h6" color="primary.main" fontWeight="bold">
                ${discountedPrice.toFixed(2)}
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ textDecoration: 'line-through' }}
              >
                ${product.price?.toFixed(2)}
              </Typography>
            </Box>
          ) : (
            <Typography variant="h6" color="primary.main" fontWeight="bold">
              ${product.price?.toFixed(2)}
            </Typography>
          )}
        </Box>

        {/* Stock status */}
        <Typography
          variant="caption"
          color={product.stock > 10 ? 'success.main' : 'warning.main'}
        >
          {product.stock > 10 ? 'In Stock' : `Only ${product.stock} left`}
        </Typography>
      </CardContent>
    </Card>
  );
});

// Skeleton loading component
export const ProductCardSkeleton = memo(function ProductCardSkeleton() {
  return (
    <Card sx={{ height: '100%' }}>
      <Skeleton variant="rectangular" height={200} />
      <CardContent>
        <Skeleton width="40%" height={24} sx={{ mb: 1 }} />
        <Skeleton width="100%" height={48} sx={{ mb: 1 }} />
        <Skeleton width="60%" height={24} sx={{ mb: 1 }} />
        <Skeleton width="50%" height={32} />
      </CardContent>
    </Card>
  );
});

export default ProductCard;

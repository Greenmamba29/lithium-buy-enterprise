import type { Supplier as ApiSupplier } from '@/hooks/useSuppliers';
import type { ProductType, PurityLevel, Supplier, VerificationTier } from '@/data/suppliers';

const PRODUCT_TYPES: readonly ProductType[] = ['raw', 'compound', 'processed'];
const PURITIES: readonly PurityLevel[] = ['99', '99.5', '99.9'];
const TIERS: readonly VerificationTier[] = ['gold', 'silver', 'bronze'];

function pick<T extends string>(value: string | null | undefined, allowed: readonly T[], fallback: T): T {
  return value && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

/**
 * The API returns suppliers in snake_case with nested products/locations; the cards,
 * quick view and comparison table read the flat camelCase `Supplier` shape. Without
 * this mapping they rendered empty prices, tiers and locations.
 */
export function toViewSupplier(s: ApiSupplier): Supplier {
  const product = s.products?.[0];
  const location = s.locations?.[0];
  const profile = s.supplier_profiles?.[0];
  const availability = product?.availability;
  return {
    id: s.id,
    name: s.name,
    ...(s.logo_url ? { logo: s.logo_url } : {}),
    verificationTier: pick(s.verification_tier, TIERS, 'bronze'),
    rating: Number(s.rating) || 0,
    reviewCount: s.review_count ?? 0,
    transactionCount: s.transaction_count ?? 0,
    pricePerUnit: Number(product?.price_per_unit) || 0,
    currency: product?.currency || 'USD',
    unit: product?.unit || 'ton',
    location: [location?.city, location?.country].filter(Boolean).join(', '),
    country: location?.country || '',
    productType: pick(product?.product_type, PRODUCT_TYPES, 'raw'),
    purityLevel: pick(product?.purity_level, PURITIES, '99'),
    responseTime: s.response_time || '',
    yearsInBusiness: s.years_in_business ?? 0,
    hasBulkDiscount: Boolean(product?.has_bulk_discount),
    minOrderQuantity: product?.min_order_quantity ?? 0,
    availability: availability === 'in-stock' || availability === 'limited' ? availability : 'contact',
    certifications: (s.certifications || []).map((c) => c.certification_type),
    description: profile?.description || '',
    specialties: profile?.specialties || [],
  };
}

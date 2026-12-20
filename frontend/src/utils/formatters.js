export const formatPrice = (value) => {
  const num = Number(value) || 0;
  return `৳${num.toFixed(2)}`;
};

export const formatCurrency = (value) => {
  const num = Number(value) || 0;
  return `$${num.toFixed(2)}`;
};

export const getProductFinalPrice = (product) => {
  if (!product) return 0;
  if (typeof product.finalPrice === 'number') return product.finalPrice;
  const price = Number(product.price) || 0;
  const discount = Math.min(100, Math.max(0, Number(product.discount) || 0));
  return Math.round(price * (1 - discount / 100) * 100) / 100;
};

export const FALLBACK_PRODUCT_IMAGE =
  'https://placehold.co/400x400/E7F1ED/59B17A?text=E-Pharmacy';

export const PRODUCT_CATEGORIES = [
  'Vitamin',
  'Takviye',
  'Ağrı Kesici',
  'Cilt Bakımı',
  'Sindirim',
  'Hijyen',
  'Anne ve Bebek',
  'Medikal Cihaz',
  'İlk Yardım',
];

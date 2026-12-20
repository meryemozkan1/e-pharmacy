const escapeRegex = (value = '') =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const calculateFinalPrice = (price, discount = 0) => {
  const safePrice = Number(price) || 0;
  const safeDiscount = Math.min(100, Math.max(0, Number(discount) || 0));
  const finalPrice = safePrice * (1 - safeDiscount / 100);
  return Math.round(finalPrice * 100) / 100;
};

const isValidEmail = (email) =>
  typeof email === 'string' &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

const isValidPhone = (phone) =>
  typeof phone === 'string' &&
  /^\+?[\d\s\-()]{7,20}$/.test(phone.trim());

module.exports = {
  escapeRegex,
  calculateFinalPrice,
  isValidEmail,
  isValidPhone,
};


const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const HttpError = require('../utils/HttpError');
const asyncHandler = require('../utils/asyncHandler');
const {
  calculateFinalPrice,
  isValidEmail,
  isValidPhone,
} = require('../utils/helpers');

const VALID_PAYMENT_METHODS = ['Cash On Delivery', 'Bank'];

const roundCurrency = (value) => Math.round(value * 100) / 100;

const buildCartSummary = (cart) => {
  if (!cart || !Array.isArray(cart.items)) {
    return { items: [], totalItems: 0, totalPrice: 0 };
  }

  const items = [];
  let totalItems = 0;
  let totalPrice = 0;

  for (const item of cart.items) {
    const product = item.product;
    if (!product || !product._id) continue;

    const finalPrice = calculateFinalPrice(product.price, product.discount);
    const subtotal = roundCurrency(finalPrice * item.quantity);

    items.push({
      product,
      quantity: item.quantity,
      unitPrice: product.price,
      discount: product.discount,
      finalPrice,
      subtotal,
    });

    totalItems += item.quantity;
    totalPrice += subtotal;
  }

  return {
    items,
    totalItems,
    totalPrice: roundCurrency(totalPrice),
  };
};

const getCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');

  if (cart) {
    const originalCount = cart.items.length;
    cart.items = cart.items.filter((item) => item.product && item.product._id);
    if (cart.items.length !== originalCount) {
      await cart.save();
    }
  }

  res.status(200).json(buildCartSummary(cart));
});

const updateCart = asyncHandler(async (req, res) => {
  const { productId, quantity, action } = req.body || {};

  if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
    throw new HttpError(400, 'Geçerli bir productId değeri giriniz.');
  }

  const allowedActions = ['set', 'add', 'remove'];
  if (action !== undefined && !allowedActions.includes(action)) {
    throw new HttpError(400, 'action değeri "set", "add" veya "remove" olmalıdır.');
  }

  const product = await Product.findById(productId);
  if (!product) {
    throw new HttpError(404, 'Ürün bulunamadı.');
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [] });
  }

  const existingIndex = cart.items.findIndex(
    (item) => item.product.toString() === productId
  );

  const shouldRemove = action === 'remove' || quantity === 0;
  let message = 'Sepet güncellendi.';

  if (shouldRemove) {
    if (existingIndex !== -1) {
      cart.items.splice(existingIndex, 1);
      message = 'Ürün sepetten çıkarıldı.';
    } else {
      message = 'Ürün sepette bulunamadı.';
    }
  } else {
    const effectiveAction = action || 'set';
    const rawQuantity =
      effectiveAction === 'add' && quantity === undefined ? 1 : Number(quantity);

    if (!Number.isInteger(rawQuantity) || rawQuantity < 1) {
      throw new HttpError(400, 'quantity pozitif bir tam sayı olmalıdır.');
    }

    const currentQuantity = existingIndex !== -1 ? cart.items[existingIndex].quantity : 0;
    const nextQuantity =
      effectiveAction === 'add' ? currentQuantity + rawQuantity : rawQuantity;

    if (nextQuantity > product.stock) {
      throw new HttpError(
        400,
        `Yetersiz stok. "${product.name}" için mevcut stok: ${product.stock}.`
      );
    }

    if (existingIndex !== -1) {
      cart.items[existingIndex].quantity = nextQuantity;
      message =
        effectiveAction === 'add'
          ? 'Ürün sepete eklendi.'
          : 'Ürün adedi güncellendi.';
    } else {
      cart.items.push({ product: product._id, quantity: nextQuantity });
      message = 'Ürün sepete eklendi.';
    }
  }

  await cart.save();
  await cart.populate('items.product');

  res.status(200).json({
    message,
    ...buildCartSummary(cart),
  });
});

const checkout = asyncHandler(async (req, res) => {
  const body = req.body || {};
  const shippingSource = body.shippingInfo || body;

  const name = typeof shippingSource.name === 'string' ? shippingSource.name.trim() : '';
  const email =
    typeof shippingSource.email === 'string'
      ? shippingSource.email.trim().toLowerCase()
      : '';
  const phone =
    typeof shippingSource.phone === 'string' ? shippingSource.phone.trim() : '';
  const address =
    typeof shippingSource.address === 'string' ? shippingSource.address.trim() : '';
  const paymentMethod = body.paymentMethod;

  const errors = [];
  if (name.length < 2) errors.push('Teslimat adı en az 2 karakter olmalıdır.');
  if (!isValidEmail(email)) errors.push('Geçerli bir e-posta adresi giriniz.');
  if (!isValidPhone(phone)) errors.push('Geçerli bir telefon numarası giriniz.');
  if (address.length < 5) errors.push('Teslimat adresi en az 5 karakter olmalıdır.');
  if (!VALID_PAYMENT_METHODS.includes(paymentMethod)) {
    errors.push('Ödeme yöntemi "Cash On Delivery" veya "Bank" olmalıdır.');
  }

  if (errors.length > 0) {
    throw new HttpError(400, 'Sipariş bilgileri geçersiz.', errors);
  }

  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  if (!cart || cart.items.length === 0) {
    throw new HttpError(400, 'Sepetiniz boş. Sipariş vermek için ürün ekleyin.');
  }

  const orderItems = [];
  let totalItems = 0;
  let totalPrice = 0;

  for (const item of cart.items) {
    const product = item.product;
    if (!product || !product._id) {
      throw new HttpError(400, 'Sepetinizdeki bazı ürünler artık mevcut değil.');
    }

    if (item.quantity > product.stock) {
      throw new HttpError(
        400,
        `Yetersiz stok: "${product.name}" için kalan stok ${product.stock}.`
      );
    }

    const finalPrice = calculateFinalPrice(product.price, product.discount);
    const subtotal = roundCurrency(finalPrice * item.quantity);

    orderItems.push({
      product: product._id,
      name: product.name,
      photo: product.photo || '',
      price: product.price,
      discount: product.discount || 0,
      finalPrice,
      quantity: item.quantity,
      subtotal,
    });

    totalItems += item.quantity;
    totalPrice += subtotal;
  }

  const decrementedItems = [];
  try {
    for (const item of orderItems) {
      const updatedProduct = await Product.findOneAndUpdate(
        { _id: item.product, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );

      if (!updatedProduct) {
        throw new HttpError(
          400,
          `Stok güncellenemedi: "${item.name}" için yeterli stok yok.`
        );
      }
      decrementedItems.push(item);
    }

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingInfo: { name, email, phone, address },
      paymentMethod,
      totalItems,
      totalPrice: roundCurrency(totalPrice),
    });

    cart.items = [];
    await cart.save();

    res.status(201).json({
      message: 'Siparişiniz başarıyla oluşturuldu.',
      order,
    });
  } catch (err) {
    if (decrementedItems.length > 0) {
      await Promise.all(
        decrementedItems.map((item) =>
          Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } })
        )
      );
    }
    throw err;
  }
});

module.exports = {
  getCart,
  updateCart,
  checkout,
};


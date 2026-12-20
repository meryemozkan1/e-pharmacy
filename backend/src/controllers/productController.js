const mongoose = require('mongoose');
const Product = require('../models/Product');
const Review = require('../models/Review');
const HttpError = require('../utils/HttpError');
const asyncHandler = require('../utils/asyncHandler');
const { escapeRegex } = require('../utils/helpers');

const DEFAULT_LIMIT = 12;
const MAX_LIMIT = 100;

const getProducts = asyncHandler(async (req, res) => {
  const { category, search, discount } = req.query;

  const page = req.query.page !== undefined ? Number(req.query.page) : 1;
  const limit = req.query.limit !== undefined ? Number(req.query.limit) : DEFAULT_LIMIT;

  if (!Number.isInteger(page) || page < 1) {
    throw new HttpError(400, 'page parametresi pozitif bir tam sayı olmalıdır.');
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
    throw new HttpError(
      400,
      `limit parametresi 1 ile ${MAX_LIMIT} arasında bir tam sayı olmalıdır.`
    );
  }

  const filter = {};

  if (typeof category === 'string' && category.trim() !== '') {
    filter.category = {
      $regex: new RegExp(`^${escapeRegex(category.trim())}$`, 'i'),
    };
  }

  if (typeof search === 'string' && search.trim() !== '') {
    const safeRegex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [
      { name: safeRegex },
      { suppliers: safeRegex },
      { category: safeRegex },
      { description: safeRegex },
    ];
  }

  if (discount !== undefined && String(discount).trim() !== '') {
    const normalizedDiscount = String(discount).trim().toLowerCase();
    if (normalizedDiscount === 'true' || normalizedDiscount === '1') {
      filter.discount = { $gt: 0 };
    } else if (normalizedDiscount === 'false' || normalizedDiscount === '0') {
      filter.discount = 0;
    } else {
      const minDiscount = Number(normalizedDiscount);
      if (!Number.isFinite(minDiscount) || minDiscount < 0 || minDiscount > 100) {
        throw new HttpError(
          400,
          'discount parametresi true, false veya 0-100 arası bir sayı olmalıdır.'
        );
      }
      filter.discount = { $gte: minDiscount };
    }
  }

  const skip = (page - 1) * limit;

  const [total, products] = await Promise.all([
    Product.countDocuments(filter),
    Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
  ]);

  const totalPages = Math.ceil(total / limit) || 1;

  res.status(200).json({
    page,
    limit,
    total,
    totalPages,
    products,
  });
});

const getProductById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(400, 'Geçersiz ürün ID formatı.');
  }

  const product = await Product.findById(id);
  if (!product) {
    throw new HttpError(404, 'Ürün bulunamadı.');
  }

  const reviews = await Review.find({ product: product._id }).sort({ createdAt: -1 });

  res.status(200).json({
    product,
    reviews,
  });
});

module.exports = {
  getProducts,
  getProductById,
};


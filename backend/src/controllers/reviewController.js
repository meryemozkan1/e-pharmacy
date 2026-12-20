const Review = require('../models/Review');
const HttpError = require('../utils/HttpError');
const asyncHandler = require('../utils/asyncHandler');

const getCustomerReviews = asyncHandler(async (req, res) => {
  const query = Review.find().sort({ createdAt: -1 });

  if (req.query.limit !== undefined) {
    const limit = Number(req.query.limit);
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new HttpError(400, 'limit parametresi 1 ile 100 arasında bir tam sayı olmalıdır.');
    }
    query.limit(limit);
  }

  const reviews = await query;

  res.status(200).json({
    count: reviews.length,
    reviews,
  });
});

module.exports = {
  getCustomerReviews,
};


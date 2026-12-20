const Store = require('../models/Store');
const asyncHandler = require('../utils/asyncHandler');

const NEAREST_LIMIT = 6;

const getNearestStores = asyncHandler(async (req, res) => {
  const { lat, lng } = req.query;
  const parsedLat = lat !== undefined ? Number(lat) : null;
  const parsedLng = lng !== undefined ? Number(lng) : null;

  const hasValidCoords =
    parsedLat !== null &&
    parsedLng !== null &&
    Number.isFinite(parsedLat) &&
    Number.isFinite(parsedLng) &&
    parsedLat >= -90 &&
    parsedLat <= 90 &&
    parsedLng >= -180 &&
    parsedLng <= 180;

  let stores = [];

  if (hasValidCoords) {
    stores = await Store.aggregate([
      {
        $geoNear: {
          near: { type: 'Point', coordinates: [parsedLng, parsedLat] },
          distanceField: 'distanceMeters',
          spherical: true,
        },
      },
      { $limit: NEAREST_LIMIT },
    ]);
  }

  if (stores.length === 0) {
    stores = await Store.aggregate([{ $sample: { size: NEAREST_LIMIT } }]);
  }

  res.status(200).json({
    count: stores.length,
    stores,
  });
});

const getAllStores = asyncHandler(async (req, res) => {
  const stores = await Store.find().sort({ rating: -1, name: 1 });

  res.status(200).json({
    count: stores.length,
    stores,
  });
});

module.exports = {
  getNearestStores,
  getAllStores,
};


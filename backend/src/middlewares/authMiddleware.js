const User = require('../models/User');
const HttpError = require('../utils/HttpError');
const asyncHandler = require('../utils/asyncHandler');
const { verifyToken } = require('../utils/jwt');

const authMiddleware = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization || '';

  if (!authHeader.startsWith('Bearer ')) {
    throw new HttpError(401, 'Yetkilendirme tokenı bulunamadı.');
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    throw new HttpError(401, 'Geçersiz yetkilendirme tokenı.');
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new HttpError(401, 'Oturum süreniz doldu. Lütfen tekrar giriş yapın.');
    }
    throw new HttpError(401, 'Geçersiz yetkilendirme tokenı.');
  }

  const user = await User.findById(decoded.id).select('+tokens');
  if (!user || !user.tokens.includes(token)) {
    throw new HttpError(401, 'Oturum geçersiz veya sonlandırılmış.');
  }

  req.user = user;
  req.token = token;
  next();
});

const authorizeRoles = (...allowedRoles) => (req, res, next) => {
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    return next(new HttpError(403, 'Bu işlem için yetkiniz bulunmamaktadır.'));
  }
  return next();
};

module.exports = {
  authMiddleware,
  authorizeRoles,
};


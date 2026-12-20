const User = require('../models/User');
const HttpError = require('../utils/HttpError');
const asyncHandler = require('../utils/asyncHandler');
const { signToken, verifyToken } = require('../utils/jwt');
const { isValidEmail, isValidPhone } = require('../utils/helpers');

const pruneExpiredTokens = (tokens = []) =>
  tokens.filter((token) => {
    try {
      verifyToken(token);
      return true;
    } catch {
      return false;
    }
  });

const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body || {};
  const errors = [];

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.push('İsim en az 2 karakter olmalıdır.');
  }
  if (!isValidEmail(email)) {
    errors.push('Geçerli bir e-posta adresi giriniz.');
  }
  if (!isValidPhone(phone)) {
    errors.push('Geçerli bir telefon numarası giriniz.');
  }
  if (!password || typeof password !== 'string' || password.length < 6) {
    errors.push('Şifre en az 6 karakter olmalıdır.');
  }

  if (errors.length > 0) {
    throw new HttpError(400, 'Kayıt bilgileri geçersiz.', errors);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new HttpError(409, 'Bu e-posta adresi zaten kayıtlı.');
  }

  const user = new User({
    name: name.trim(),
    email: normalizedEmail,
    phone: phone.trim(),
    password,
  });

  const token = signToken({ id: user._id.toString() });
  user.tokens = [token];
  await user.save();

  res.status(201).json({
    message: 'Kayıt işlemi başarılı.',
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
    },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};
  const errors = [];

  if (!isValidEmail(email)) {
    errors.push('Geçerli bir e-posta adresi giriniz.');
  }
  if (!password || typeof password !== 'string') {
    errors.push('Şifre alanı zorunludur.');
  }

  if (errors.length > 0) {
    throw new HttpError(400, 'Giriş bilgileri geçersiz.', errors);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+password +tokens');

  if (!user || !(await user.comparePassword(password))) {
    throw new HttpError(401, 'E-posta veya şifre hatalı.');
  }

  const token = signToken({ id: user._id.toString() });
  user.tokens = [...pruneExpiredTokens(user.tokens), token];
  await user.save();

  res.status(200).json({
    message: 'Giriş başarılı.',
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
    },
  });
});

const logout = asyncHandler(async (req, res) => {
  req.user.tokens = req.user.tokens.filter((activeToken) => activeToken !== req.token);
  await req.user.save();

  res.status(200).json({
    message: 'Çıkış başarılı.',
  });
});

const getUserInfo = asyncHandler(async (req, res) => {
  res.status(200).json({
    name: req.user.name,
    email: req.user.email,
  });
});

module.exports = {
  register,
  login,
  logout,
  getUserInfo,
};


const mongoose = require('mongoose');

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Sunucu hatası oluştu.';
  let errors = err.errors || null;

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Geçersiz JSON gövdesi gönderildi.';
  } else if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = 'Doğrulama hatası oluştu.';
    errors = Object.values(err.errors).map((fieldError) => fieldError.message);
  } else if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = `Geçersiz ${err.path} değeri: ${err.value}`;
  } else if (err.code === 11000) {
    statusCode = 409;
    const duplicateFields = Object.keys(err.keyPattern || {});
    message =
      duplicateFields.length > 0
        ? `Bu ${duplicateFields.join(', ')} zaten kullanılıyor.`
        : 'Bu kayıt zaten mevcut.';
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Geçersiz token.';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Oturum süreniz doldu. Lütfen tekrar giriş yapın.';
  }

  if (process.env.NODE_ENV !== 'test' && statusCode >= 500) {
    console.error('Unhandled error:', err);
  }

  const response = {
    status: statusCode >= 400 && statusCode < 500 ? 'fail' : 'error',
    statusCode,
    message,
  };

  if (errors) {
    response.errors = errors;
  }

  if (process.env.NODE_ENV === 'development' && statusCode >= 500 && err.stack) {
    response.stack = err.stack;
  }

  return res.status(statusCode).json(response);
};

module.exports = errorHandler;


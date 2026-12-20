const STATUS_MESSAGES = {
  400: 'Geçersiz istek',
  401: 'Yetkilendirme gerekli',
  403: 'Bu işlem için yetkiniz yok',
  404: 'Kayıt bulunamadı',
  409: 'Kayıt zaten mevcut',
  500: 'Sunucu hatası',
};

class HttpError extends Error {
  constructor(statusCode, message, errors = null) {
    super(message || STATUS_MESSAGES[statusCode] || 'Beklenmeyen bir hata oluştu');
    this.statusCode = statusCode;
    this.status = statusCode >= 400 && statusCode < 500 ? 'fail' : 'error';
    this.isOperational = true;
    if (errors) {
      this.errors = errors;
    }
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = HttpError;


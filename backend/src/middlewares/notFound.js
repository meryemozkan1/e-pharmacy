const HttpError = require('../utils/HttpError');

const notFound = (req, res, next) => {
  next(new HttpError(404, `İstenen kaynak bulunamadı: ${req.method} ${req.originalUrl}`));
};

module.exports = notFound;


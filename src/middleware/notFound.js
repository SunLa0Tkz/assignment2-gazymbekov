const HttpError = require('../utils/httpError');

function notFound(req, res, next) {
  next(new HttpError(404, `Route ${req.path} not found`));
}

module.exports = notFound;

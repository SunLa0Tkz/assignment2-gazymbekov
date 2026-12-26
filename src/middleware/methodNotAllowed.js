const HttpError = require('../utils/httpError');

function methodNotAllowed(...allowedMethods) {
  return (req, res, next) => {
    res.set('Allow', allowedMethods.join(', '));
    next(new HttpError(405, `Method ${req.method} is not allowed on ${req.originalUrl}`));
  };
}

module.exports = methodNotAllowed;

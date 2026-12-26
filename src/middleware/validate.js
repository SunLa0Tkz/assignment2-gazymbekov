const HttpError = require('../utils/httpError');

function validate(findErrors, options) {
  return (req, res, next) => {
    const errors = findErrors(req.body, options);
    if (errors.length > 0) {
      next(new HttpError(400, 'Validation failed', errors));
      return;
    }
    next();
  };
}

module.exports = validate;

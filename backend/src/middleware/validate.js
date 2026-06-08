const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

const validate = (validations) => async (req, res, next) => {
  for (const validation of validations) {
    await validation.run(req);
  }
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();

  const messages = errors.array().map((e) => e.msg).join('. ');
  next(new AppError(messages, 422));
};

module.exports = validate;

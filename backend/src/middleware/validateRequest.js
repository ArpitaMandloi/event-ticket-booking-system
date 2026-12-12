const { AppError } = require('./errorHandler');

/**
 * Validate a request property ('body' or 'query') against a Joi schema.
 *
 * @param {import('joi').ObjectSchema} schema
 * @param {'body'|'query'} source
 */
const validateRequest = (schema, source = 'body') => (req, res, next) => {
  const { error, value } = schema.validate(req[source], {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const message = error.details.map((detail) => detail.message).join('; ');
    return next(new AppError(message, 400));
  }

  req[source] = value;
  return next();
};

module.exports = {
  validateBody: (schema) => validateRequest(schema, 'body'),
  validateQuery: (schema) => validateRequest(schema, 'query'),
};

const { error } = require('../utils/response');

const validate = (schema, property = 'body') => (req, res, next) => {
  if (!schema || !schema.validate) {
    return next();
  }

  const { value, error: validationError } = schema.validate(req[property], {
    abortEarly: false,
    stripUnknown: true,
  });

  if (validationError) {
    const details = validationError.details.map((d) => d.message);
    return error(res, { status: 400, message: 'Validation error', errors: details });
  }

  req[property] = value;
  return next();
};

module.exports = validate;

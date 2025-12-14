const success = (res, { status = 200, message = 'OK', data = null, pagination = undefined }) =>
  res.status(status).json({
    success: true,
    message,
    data,
    ...(pagination ? { pagination } : {}),
  });

const error = (res, { status = 500, message = 'Internal Server Error', errors = undefined }) =>
  res.status(status).json({
    success: false,
    message,
    ...(errors ? { errors } : {}),
  });

module.exports = { success, error };

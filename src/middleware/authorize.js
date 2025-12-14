const { error } = require('../utils/response');

const authorizeRoles = (...roles) => (req, res, next) => {
  if (!req.user) {
    return error(res, { status: 401, message: 'Unauthorized' });
  }
  if (!roles.includes(req.user.role)) {
    return error(res, { status: 403, message: 'Forbidden: insufficient permissions' });
  }
  return next();
};

module.exports = authorizeRoles;

const { verifyAccessToken } = require('../utils/token');
const { error } = require('../utils/response');

const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return error(res, { status: 401, message: 'Authorization token is missing' });
  }

  try {
    const decoded = verifyAccessToken(token);
    req.user = { id: decoded.userId, role: decoded.role };
    return next();
  } catch (err) {
    const message = err.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token';
    return error(res, { status: 401, message });
  }
};

module.exports = authenticate;

const { error } = require('../utils/response');

const notFound = (req, res) => error(res, { status: 404, message: 'Route not found' });

module.exports = notFound;

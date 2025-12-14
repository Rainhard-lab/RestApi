require('dotenv').config();

const config = {
  accessSecret: process.env.JWT_SECRET || 'dev_access_secret',
  accessExpiresIn: process.env.JWT_EXPIRES_IN || '15m',
  refreshSecret: process.env.JWT_REFRESH_SECRET || 'dev_refresh_secret',
  refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
};

module.exports = config;

const bcrypt = require('bcrypt');
const prisma = require('../config/prisma');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require('../utils/token');
const { success, error } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

const sanitizeUser = (user) => {
  const { password, ...rest } = user;
  return rest;
};

const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return error(res, { status: 409, message: 'Email already registered' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      role: 'USER',
    },
  });

  const payload = { userId: user.id, role: user.role, timestamp: Date.now() };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  return success(res, {
    status: 201,
    message: 'Registration successful',
    data: { user: sanitizeUser(user), accessToken, refreshToken },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    return error(res, { status: 401, message: 'Invalid email or password' });
  }

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    return error(res, { status: 401, message: 'Invalid email or password' });
  }

  const payload = { userId: user.id, role: user.role, timestamp: Date.now() };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  return success(res, {
    message: 'Login successful',
    data: { user: sanitizeUser(user), accessToken, refreshToken },
  });
});

const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return error(res, { status: 400, message: 'Refresh token is required' });
  }

  try {
    const decoded = verifyRefreshToken(refreshToken);
    const user = await prisma.user.findUnique({ where: { id: decoded.userId } });
    if (!user) {
      return error(res, { status: 401, message: 'User not found' });
    }

    const payload = { userId: user.id, role: user.role, timestamp: Date.now() };
    const newAccessToken = generateAccessToken(payload);
    const newRefreshToken = generateRefreshToken(payload);

    return success(res, {
      message: 'Token refreshed',
      data: { accessToken: newAccessToken, refreshToken: newRefreshToken },
    });
  } catch (err) {
    return error(res, { status: 401, message: 'Invalid or expired refresh token' });
  }
});

const me = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { id: true, email: true, name: true, role: true, createdAt: true, updatedAt: true },
  });

  if (!user) {
    return error(res, { status: 404, message: 'User not found' });
  }

  return success(res, { message: 'Current user', data: user });
});

module.exports = { register, login, refresh, me };

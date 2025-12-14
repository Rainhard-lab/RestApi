const express = require('express');
const authRoutes = require('./authRoutes');
const projectRoutes = require('./projectRoutes');
const taskRoutes = require('./taskRoutes');
const labelRoutes = require('./labelRoutes');
const { success } = require('../utils/response');

const router = express.Router();

router.get('/health', (req, res) =>
  success(res, {
    message: 'OK',
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    },
  })
);

router.use('/auth', authRoutes);
router.use('/projects', projectRoutes);
router.use('/tasks', taskRoutes);
router.use('/labels', labelRoutes);

module.exports = router;

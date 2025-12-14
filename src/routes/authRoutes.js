const express = require('express');
const authController = require('../controllers/authController');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/auth');
const schemas = require('../validators/authValidator');

const router = express.Router();

router.post('/register', validate(schemas.register), authController.register);
router.post('/login', validate(schemas.login), authController.login);
router.post('/refresh', validate(schemas.refresh), authController.refresh);
router.get('/me', authenticate, authController.me);

module.exports = router;

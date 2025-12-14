const express = require('express');
const Joi = require('joi');
const labelController = require('../controllers/labelController');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/auth');
const { baseQuery } = require('../validators/common');
const labelSchema = require('../validators/labelValidator');

const router = express.Router();

const idParam = Joi.object({ id: Joi.number().integer().required() });

const labelQuery = baseQuery.append({
  color: Joi.string().optional(),
  ownerId: Joi.number().integer().optional(),
});

router.get('/', authenticate, validate(labelQuery, 'query'), labelController.listLabels);
router.get('/:id', authenticate, validate(idParam, 'params'), labelController.getLabelById);
router.post('/', authenticate, validate(labelSchema.create), labelController.createLabel);
router.put(
  '/:id',
  authenticate,
  validate(idParam, 'params'),
  validate(labelSchema.update),
  labelController.updateLabel
);
router.delete(
  '/:id',
  authenticate,
  validate(idParam, 'params'),
  labelController.deleteLabel
);

module.exports = router;

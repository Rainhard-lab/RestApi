const express = require('express');
const Joi = require('joi');
const taskController = require('../controllers/taskController');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/auth');
const { baseQuery } = require('../validators/common');
const taskSchema = require('../validators/taskValidator');

const router = express.Router();

const idParam = Joi.object({ id: Joi.number().integer().required() });

const taskQuery = baseQuery.append({
  status: Joi.string().valid(...taskSchema.statuses).optional(),
  priority: Joi.string().valid(...taskSchema.priorities).optional(),
  projectId: Joi.number().integer().optional(),
  assigneeId: Joi.number().integer().optional(),
  dueFrom: Joi.date().iso().optional(),
  dueTo: Joi.date().iso().optional(),
});

router.get('/', authenticate, validate(taskQuery, 'query'), taskController.listTasks);
router.get('/:id', authenticate, validate(idParam, 'params'), taskController.getTaskById);
router.post('/', authenticate, validate(taskSchema.create), taskController.createTask);
router.put(
  '/:id',
  authenticate,
  validate(idParam, 'params'),
  validate(taskSchema.update),
  taskController.updateTask
);
router.delete(
  '/:id',
  authenticate,
  validate(idParam, 'params'),
  taskController.deleteTask
);

module.exports = router;

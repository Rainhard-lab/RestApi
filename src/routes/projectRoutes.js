const express = require('express');
const Joi = require('joi');
const projectController = require('../controllers/projectController');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/auth');
const { baseQuery } = require('../validators/common');
const projectSchema = require('../validators/projectValidator');

const router = express.Router();

const idParam = Joi.object({ id: Joi.number().integer().required() });

router.get('/', authenticate, validate(baseQuery, 'query'), projectController.listProjects);
router.get('/:id', authenticate, validate(idParam, 'params'), projectController.getProjectById);
router.post('/', authenticate, validate(projectSchema.create), projectController.createProject);
router.put(
  '/:id',
  authenticate,
  validate(idParam, 'params'),
  validate(projectSchema.update),
  projectController.updateProject
);
router.delete(
  '/:id',
  authenticate,
  validate(idParam, 'params'),
  projectController.deleteProject
);

module.exports = router;

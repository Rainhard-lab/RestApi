const Joi = require('joi');

const statuses = ['TODO', 'IN_PROGRESS', 'DONE'];
const priorities = ['LOW', 'MEDIUM', 'HIGH'];

const create = Joi.object({
  title: Joi.string().min(3).max(200).required(),
  description: Joi.string().allow('').max(1000).optional(),
  status: Joi.string().valid(...statuses).optional(),
  priority: Joi.string().valid(...priorities).optional(),
  dueDate: Joi.date().iso().optional(),
  projectId: Joi.number().integer().required(),
  assigneeId: Joi.number().integer().optional(),
  labels: Joi.array().items(Joi.number().integer()).optional(),
});

const update = Joi.object({
  title: Joi.string().min(3).max(200).optional(),
  description: Joi.string().allow('').max(1000).optional(),
  status: Joi.string().valid(...statuses).optional(),
  priority: Joi.string().valid(...priorities).optional(),
  dueDate: Joi.date().iso().allow(null).optional(),
  assigneeId: Joi.number().integer().allow(null).optional(),
  labels: Joi.array().items(Joi.number().integer()).optional(),
});

module.exports = { create, update, statuses, priorities };

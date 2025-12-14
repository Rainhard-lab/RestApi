const Joi = require('joi');

const create = Joi.object({
  name: Joi.string().min(3).max(150).required(),
  description: Joi.string().allow('').max(500).optional(),
});

const update = Joi.object({
  name: Joi.string().min(3).max(150).optional(),
  description: Joi.string().allow('').max(500).optional(),
});

module.exports = { create, update };

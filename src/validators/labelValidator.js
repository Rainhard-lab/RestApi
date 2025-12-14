const Joi = require('joi');

const create = Joi.object({
  name: Joi.string().min(2).max(50).required(),
  color: Joi.string().max(20).optional(),
});

const update = Joi.object({
  name: Joi.string().min(2).max(50).optional(),
  color: Joi.string().max(20).allow(null).optional(),
});

module.exports = { create, update };

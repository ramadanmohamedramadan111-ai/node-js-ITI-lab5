const Joi = require("joi");

const createPost = {
  body: Joi.object({
    title: Joi.string().min(3).required(),
    content: Joi.string().required(),
  }),
};

const updatePost = {
  body: Joi.object({
    title: Joi.string().min(3),
    content: Joi.string(),
  }),
};

const objectIdParam = {
  params: Joi.object({
    id: Joi.string().hex().length(24).required(),
  }),
};

module.exports = {
  createPost,
  updatePost,
  objectIdParam,
};
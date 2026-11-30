const Joi = require("joi");

const createCustomer = {
  body: Joi.object({
    fullName: Joi.string().trim().required(),
    phone: Joi.string().trim().required(),
    email: Joi.string().trim().lowercase().email().allow(""),
    startDate: Joi.date().iso().required(),
    durationMonths: Joi.number().integer().valid(3, 6, 12).required(),
  }),
};

const sendReminderEmail = {
  body: Joi.object({
    subject: Joi.string().trim().max(150).required(),
    message: Joi.string().trim().min(1).max(5000).required(),
  }),
};

module.exports = {
  createCustomer,
  sendReminderEmail,
};

const Joi = require('joi');

const bookTicketsSchema = Joi.object({
  ticketCount: Joi.number().integer().min(1).required().messages({
    'number.base': 'ticketCount must be a number',
    'number.integer': 'ticketCount must be an integer',
    'number.min': 'ticketCount must be at least 1',
    'any.required': 'ticketCount is required',
  }),
});

const addSeatsSchema = Joi.object({
  seats: Joi.number().integer().min(1).required().messages({
    'number.base': 'seats must be a number',
    'number.integer': 'seats must be an integer',
    'number.min': 'seats must be at least 1',
    'any.required': 'seats is required',
  }),
});

module.exports = {
  bookTicketsSchema,
  addSeatsSchema,
};

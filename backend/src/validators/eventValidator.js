const Joi = require('joi');

const createEventSchema = Joi.object({
  name: Joi.string().trim().min(2).max(150).required(),
  eventCode: Joi.string().trim().uppercase().min(2).max(50).required(),
  venue: Joi.string().trim().min(2).max(150).required(),
  category: Joi.string().trim().min(2).max(60).required(),
  date: Joi.date().iso().required(),
  ticketPrice: Joi.number().min(0).required(),
  availableSeats: Joi.number().integer().min(0).required(),
});

const updateEventSchema = Joi.object({
  name: Joi.string().trim().min(2).max(150),
  eventCode: Joi.string().trim().uppercase().min(2).max(50),
  venue: Joi.string().trim().min(2).max(150),
  category: Joi.string().trim().min(2).max(60),
  date: Joi.date().iso(),
  ticketPrice: Joi.number().min(0),
  availableSeats: Joi.number().integer().min(0),
}).min(1);

const searchEventsSchema = Joi.object({
  name: Joi.string().trim().allow(''),
  venue: Joi.string().trim().allow(''),
  category: Joi.string().trim().allow(''),
  startDate: Joi.date().iso(),
  endDate: Joi.date().iso(),
  minPrice: Joi.number().min(0),
  maxPrice: Joi.number().min(0),
}).custom((value, helpers) => {
  if (
    value.minPrice !== undefined &&
    value.maxPrice !== undefined &&
    value.minPrice > value.maxPrice
  ) {
    return helpers.message('minPrice cannot be greater than maxPrice');
  }
  if (
    value.startDate !== undefined &&
    value.endDate !== undefined &&
    new Date(value.startDate) > new Date(value.endDate)
  ) {
    return helpers.message('startDate cannot be after endDate');
  }
  return value;
});

module.exports = {
  createEventSchema,
  updateEventSchema,
  searchEventsSchema,
};

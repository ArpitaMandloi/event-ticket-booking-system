const mongoose = require('mongoose');
const Event = require('../models/Event');
const { AppError } = require('../middleware/errorHandler');

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const ensureValidObjectId = (id, label = 'event ID') => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${label}`, 400);
  }
};

const createEvent = async (payload, adminId) => {
  const existing = await Event.findOne({ eventCode: payload.eventCode.toUpperCase() });
  if (existing) {
    throw new AppError(`Event code "${payload.eventCode.toUpperCase()}" already exists`, 409);
  }

  return Event.create({
    ...payload,
    eventCode: payload.eventCode.toUpperCase(),
    createdBy: adminId,
  });
};

const getUpcomingEvents = async () => {
  return Event.find({ date: { $gt: new Date() } }).sort({ date: 1 });
};

const searchEvents = async (filters) => {
  const query = {};

  if (filters.name) {
    query.name = { $regex: escapeRegex(filters.name), $options: 'i' };
  }
  if (filters.venue) {
    query.venue = { $regex: escapeRegex(filters.venue), $options: 'i' };
  }
  if (filters.category) {
    query.category = { $regex: `^${escapeRegex(filters.category)}$`, $options: 'i' };
  }

  if (filters.startDate || filters.endDate) {
    query.date = {};
    if (filters.startDate) {
      query.date.$gte = new Date(filters.startDate);
    }
    if (filters.endDate) {
      query.date.$lte = new Date(filters.endDate);
    }
  }

  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    query.ticketPrice = {};
    if (filters.minPrice !== undefined) {
      query.ticketPrice.$gte = Number(filters.minPrice);
    }
    if (filters.maxPrice !== undefined) {
      query.ticketPrice.$lte = Number(filters.maxPrice);
    }
  }

  return Event.find(query).sort({ date: 1 });
};

const getEventById = async (eventId) => {
  ensureValidObjectId(eventId);
  const event = await Event.findById(eventId);
  if (!event) {
    throw new AppError('Event not found', 404);
  }
  return event;
};

const updateEvent = async (eventId, payload) => {
  ensureValidObjectId(eventId);

  if (payload.eventCode) {
    const normalizedCode = payload.eventCode.toUpperCase();
    const conflict = await Event.findOne({
      eventCode: normalizedCode,
      _id: { $ne: eventId },
    });
    if (conflict) {
      throw new AppError(`Event code "${normalizedCode}" already exists`, 409);
    }
    payload.eventCode = normalizedCode;
  }

  const event = await Event.findByIdAndUpdate(eventId, payload, {
    returnDocument: 'after',
    runValidators: true,
  });

  if (!event) {
    throw new AppError('Event not found', 404);
  }
  return event;
};

const deleteEvent = async (eventId) => {
  ensureValidObjectId(eventId);
  const deleted = await Event.findByIdAndDelete(eventId);
  if (!deleted) {
    throw new AppError('Event not found', 404);
  }
  return deleted;
};

module.exports = {
  ensureValidObjectId,
  createEvent,
  getUpcomingEvents,
  searchEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};

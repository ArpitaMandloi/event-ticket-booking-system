const Event = require('../models/Event');
const Booking = require('../models/Booking');
const { AppError } = require('../middleware/errorHandler');
const { ensureValidObjectId } = require('./eventService');

const bookTickets = async (eventId, userId, ticketCount) => {
  ensureValidObjectId(eventId, 'event ID');

  const now = new Date();
  const updatedEvent = await Event.findOneAndUpdate(
    {
      _id: eventId,
      date: { $gt: now },
      availableSeats: { $gte: ticketCount },
    },
    {
      $inc: { availableSeats: -ticketCount },
    },
    {
      returnDocument: 'after',
    }
  );

  if (!updatedEvent) {
    const existingEvent = await Event.findById(eventId);
    if (!existingEvent) {
      throw new AppError('Event not found', 404);
    }
    if (existingEvent.date <= now) {
      throw new AppError('Cannot book tickets for past or already-started events', 400);
    }
    throw new AppError(
      `Insufficient seats available. Only ${existingEvent.availableSeats} seat(s) left.`,
      400
    );
  }

  const ticketPriceAtBooking = updatedEvent.ticketPrice;
  const totalPrice = Number((ticketPriceAtBooking * ticketCount).toFixed(2));

  try {
    const booking = await Booking.create({
      user: userId,
      event: updatedEvent._id,
      ticketCount,
      ticketPriceAtBooking,
      totalPrice,
      bookedAt: new Date(),
      status: 'confirmed',
    });

    return {
      booking,
      remainingSeats: updatedEvent.availableSeats,
    };
  } catch (error) {
    // Compensate seat decrement if creating the booking document fails
    await Event.findByIdAndUpdate(updatedEvent._id, {
      $inc: { availableSeats: ticketCount },
    });
    throw error;
  }
};

const addSeats = async (eventId, seats) => {
  ensureValidObjectId(eventId, 'event ID');

  const event = await Event.findByIdAndUpdate(
    eventId,
    { $inc: { availableSeats: seats } },
    { returnDocument: 'after', runValidators: true }
  );

  if (!event) {
    throw new AppError('Event not found', 404);
  }

  return event;
};

const getUserBookings = async (userId) => {
  return Booking.find({ user: userId }).populate('event').sort({ bookedAt: -1 });
};

const cancelBooking = async (bookingId, userId) => {
  ensureValidObjectId(bookingId, 'booking ID');

  const booking = await Booking.findById(bookingId);
  if (!booking) {
    throw new AppError('Booking not found', 404);
  }

  if (booking.user.toString() !== userId.toString()) {
    throw new AppError('Access denied: you can only cancel your own bookings', 403);
  }

  if (booking.status === 'cancelled') {
    throw new AppError('Booking has already been cancelled', 400);
  }

  const event = await Event.findById(booking.event);
  if (!event) {
    throw new AppError('Associated event not found', 404);
  }

  if (event.date <= new Date()) {
    throw new AppError('Cannot cancel booking after the event has started', 400);
  }

  // Atomic conditional status update prevents duplicate cancellation race conditions
  const cancelledBooking = await Booking.findOneAndUpdate(
    {
      _id: bookingId,
      user: userId,
      status: 'confirmed',
    },
    {
      $set: {
        status: 'cancelled',
        cancelledAt: new Date(),
      },
    },
    {
      returnDocument: 'after',
    }
  );

  if (!cancelledBooking) {
    throw new AppError('Booking has already been cancelled', 400);
  }

  const updatedEvent = await Event.findByIdAndUpdate(
    booking.event,
    { $inc: { availableSeats: booking.ticketCount } },
    { returnDocument: 'after' }
  );

  return {
    booking: cancelledBooking,
    event: updatedEvent,
  };
};

module.exports = {
  bookTickets,
  addSeats,
  getUserBookings,
  cancelBooking,
};

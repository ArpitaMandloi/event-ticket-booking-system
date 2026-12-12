const bookingService = require('../services/bookingService');

const bookEventTickets = async (req, res, next) => {
  try {
    const result = await bookingService.bookTickets(
      req.params.id,
      req.user._id,
      req.body.ticketCount
    );
    res.status(201).json({
      status: 'success',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const addEventSeats = async (req, res, next) => {
  try {
    const event = await bookingService.addSeats(req.params.id, req.body.seats);
    res.status(200).json({
      status: 'success',
      data: { event },
    });
  } catch (error) {
    next(error);
  }
};

const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await bookingService.getUserBookings(req.user._id);
    res.status(200).json({
      status: 'success',
      results: bookings.length,
      data: { bookings },
    });
  } catch (error) {
    next(error);
  }
};

const cancelMyBooking = async (req, res, next) => {
  try {
    const result = await bookingService.cancelBooking(req.params.id, req.user._id);
    res.status(200).json({
      status: 'success',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  bookEventTickets,
  addEventSeats,
  getMyBookings,
  cancelMyBooking,
};

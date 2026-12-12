const express = require('express');
const eventController = require('../controllers/eventController');
const bookingController = require('../controllers/bookingController');
const { authenticate, authorizeRoles } = require('../middleware/authMiddleware');
const { validateBody, validateQuery } = require('../middleware/validateRequest');
const {
  createEventSchema,
  updateEventSchema,
  searchEventsSchema,
} = require('../validators/eventValidator');
const { bookTicketsSchema, addSeatsSchema } = require('../validators/bookingValidator');

const router = express.Router();

// Public routes (search must be declared before :id)
router.get('/search', validateQuery(searchEventsSchema), eventController.searchEvents);
router.get('/', eventController.getUpcomingEvents);
router.get('/:id', eventController.getEventById);

// Booking & seat management routes
router.post(
  '/:id/book',
  authenticate,
  validateBody(bookTicketsSchema),
  bookingController.bookEventTickets
);
router.post(
  '/:id/add-seats',
  authenticate,
  authorizeRoles('admin'),
  validateBody(addSeatsSchema),
  bookingController.addEventSeats
);

// Admin-only event CRUD routes
router.post(
  '/',
  authenticate,
  authorizeRoles('admin'),
  validateBody(createEventSchema),
  eventController.createEvent
);
router.put(
  '/:id',
  authenticate,
  authorizeRoles('admin'),
  validateBody(updateEventSchema),
  eventController.updateEvent
);
router.delete('/:id', authenticate, authorizeRoles('admin'), eventController.deleteEvent);

module.exports = router;

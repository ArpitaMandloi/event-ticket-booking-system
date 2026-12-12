const express = require('express');
const eventController = require('../controllers/eventController');
const { authenticate, authorizeRoles } = require('../middleware/authMiddleware');
const { validateBody, validateQuery } = require('../middleware/validateRequest');
const {
  createEventSchema,
  updateEventSchema,
  searchEventsSchema,
} = require('../validators/eventValidator');

const router = express.Router();

// Public routes (search must be declared before :id)
router.get('/search', validateQuery(searchEventsSchema), eventController.searchEvents);
router.get('/', eventController.getUpcomingEvents);
router.get('/:id', eventController.getEventById);

// Admin-only routes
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

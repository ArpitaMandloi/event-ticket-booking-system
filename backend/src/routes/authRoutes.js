const express = require('express');
const { register, login, getMe, adminCheck } = require('../controllers/authController');
const { authenticate, authorizeRoles } = require('../middleware/authMiddleware');
const { validateBody } = require('../middleware/validateRequest');
const { registerSchema, loginSchema } = require('../validators/authValidator');

const router = express.Router();

router.post('/register', validateBody(registerSchema), register);
router.post('/login', validateBody(loginSchema), login);
router.get('/me', authenticate, getMe);
router.get('/admin-check', authenticate, authorizeRoles('admin'), adminCheck);

module.exports = router;

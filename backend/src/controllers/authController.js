const authService = require('../services/authService');

const register = async (req, res, next) => {
  try {
    const result = await authService.registerUser(req.body);
    res.status(201).json({
      status: 'success',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const result = await authService.loginUser(req.body);
    res.status(200).json({
      status: 'success',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getMe = (req, res) => {
  res.status(200).json({
    status: 'success',
    data: {
      user: authService.formatUserResponse(req.user),
    },
  });
};

const adminCheck = (req, res) => {
  res.status(200).json({
    status: 'success',
    data: {
      role: req.user.role,
    },
  });
};

module.exports = {
  register,
  login,
  getMe,
  adminCheck,
};

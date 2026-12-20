const express = require('express');
const {
  register,
  login,
  logout,
  getUserInfo,
} = require('../controllers/userController');
const { authMiddleware } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/logout', authMiddleware, logout);
router.get('/user-info', authMiddleware, getUserInfo);

module.exports = router;


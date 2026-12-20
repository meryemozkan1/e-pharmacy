const express = require('express');
const {
  getCart,
  updateCart,
  checkout,
} = require('../controllers/cartController');
const { authMiddleware } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', getCart);
router.put('/update', updateCart);
router.post('/checkout', checkout);

module.exports = router;


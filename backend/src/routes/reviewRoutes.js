const express = require('express');
const { getCustomerReviews } = require('../controllers/reviewController');

const router = express.Router();

router.get('/', getCustomerReviews);

module.exports = router;


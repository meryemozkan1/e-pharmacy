const express = require('express');
const {
  getNearestStores,
  getAllStores,
} = require('../controllers/storeController');

const router = express.Router();

router.get('/nearest', getNearestStores);
router.get('/', getAllStores);

module.exports = router;


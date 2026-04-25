const express = require('express');
const {
  getBusinesses,
  getBusinessById,
} = require('../controllers/businessController');

const router = express.Router();

router.get('/', getBusinesses);
router.get('/:id', getBusinessById);

module.exports = router;

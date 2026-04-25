const express = require('express');
const {
  getOperatorQueue,
  callNextCustomer,
  completeService,
} = require('../controllers/operatorController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/queue/:businessId', protect, authorize('operator', 'admin'), getOperatorQueue);
router.put('/call-next/:businessId', protect, authorize('operator', 'admin'), callNextCustomer);
router.put('/complete/:queueId', protect, authorize('operator', 'admin'), completeService);

module.exports = router;

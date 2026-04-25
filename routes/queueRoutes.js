const express = require('express');
const {
  joinQueue,
  getMyActiveQueue,
  getQueueStatus,
  cancelQueue,
  getQueueHistory,
} = require('../controllers/queueController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/join', protect, joinQueue);
router.get('/my-active', protect, getMyActiveQueue);
router.get('/status/:queueId', protect, getQueueStatus);
router.delete('/cancel/:queueId', protect, cancelQueue);
router.get('/history', protect, getQueueHistory);

module.exports = router;

const express = require('express');
const {
  getAnalytics,
  getAllBusinesses,
  createBusiness,
  updateBusiness,
  deleteBusiness,
  getAllUsers,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Apply admin protection to all routes
router.use(protect, authorize('admin'));

router.get('/analytics', getAnalytics);
router.get('/businesses', getAllBusinesses);
router.post('/business/create', createBusiness);
router.put('/business/update/:id', updateBusiness);
router.delete('/business/delete/:id', deleteBusiness);
router.get('/users', getAllUsers);

module.exports = router;

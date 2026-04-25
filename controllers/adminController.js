const User = require('../models/User');
const Business = require('../models/Business');
const Queue = require('../models/Queue');

// @desc    Get admin analytics
// @route   GET /api/admin/analytics
// @access  Private (admin)
exports.getAnalytics = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalBusinesses = await Business.countDocuments();
    const totalOperators = await User.countDocuments({ role: 'operator' });
    const totalQueues = await Queue.countDocuments();
    const completedQueues = await Queue.countDocuments({ status: 'completed' });

    const businessStats = await Business.aggregate([
      {
        $lookup: {
          from: 'queues',
          localField: '_id',
          foreignField: 'businessId',
          as: 'queues',
        },
      },
      {
        $project: {
          name: 1,
          activeQueues: {
            $size: {
              $filter: {
                input: '$queues',
                as: 'q',
                cond: { $in: ['$$q.status', ['waiting', 'serving']] },
              },
            },
          },
          completedToday: {
            $size: {
              $filter: {
                input: '$queues',
                as: 'q',
                cond: {
                  $and: [
                    { $eq: ['$$q.status', 'completed'] },
                    {
                      $gte: [
                        '$$q.completedAt',
                        new Date(new Date().setHours(0, 0, 0, 0)),
                      ],
                    },
                  ],
                },
              },
            },
          },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      analytics: {
        totalUsers,
        totalBusinesses,
        totalOperators,
        totalQueues,
        completedQueues,
        businessStats,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all businesses
// @route   GET /api/admin/businesses
// @access  Private (admin)
exports.getAllBusinesses = async (req, res, next) => {
  try {
    const businesses = await Business.find();

    res.status(200).json({
      success: true,
      count: businesses.length,
      data: businesses,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create business
// @route   POST /api/admin/business/create
// @access  Private (admin)
exports.createBusiness = async (req, res, next) => {
  try {
    const { name, type, location, avgServiceTime, operatorCount } = req.body;

    // Validate input
    if (!name || !type || !location) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, type, and location',
      });
    }

    const business = await Business.create({
      name,
      type,
      location,
      avgServiceTime: avgServiceTime || 5,
      operatorCount: operatorCount || 1,
      isActive: true,
    });

    res.status(201).json({
      success: true,
      data: business,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update business
// @route   PUT /api/admin/business/update/:id
// @access  Private (admin)
exports.updateBusiness = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, type, location, avgServiceTime, isActive, operatorCount } = req.body;

    let business = await Business.findById(id);

    if (!business) {
      return res.status(404).json({
        success: false,
        message: 'Business not found',
      });
    }

    business.name = name || business.name;
    business.type = type || business.type;
    business.location = location || business.location;
    business.avgServiceTime = avgServiceTime || business.avgServiceTime;
    business.isActive = isActive !== undefined ? isActive : business.isActive;
    business.operatorCount = operatorCount || business.operatorCount;

    business = await business.save();

    res.status(200).json({
      success: true,
      data: business,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete business
// @route   DELETE /api/admin/business/delete/:id
// @access  Private (admin)
exports.deleteBusiness = async (req, res, next) => {
  try {
    const { id } = req.params;

    const business = await Business.findById(id);

    if (!business) {
      return res.status(404).json({
        success: false,
        message: 'Business not found',
      });
    }

    await Business.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Business deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (admin)
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().populate('businessId', 'name');

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

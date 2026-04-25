const Queue = require('../models/Queue');
const Business = require('../models/Business');

// @desc    Join queue
// @route   POST /api/queue/join
// @access  Private
exports.joinQueue = async (req, res, next) => {
  try {
    const { businessId } = req.body;
    const userId = req.user.id;

    // Validate business
    const business = await Business.findById(businessId);
    if (!business) {
      return res.status(404).json({
        success: false,
        message: 'Business not found',
      });
    }

    // Check if user already has active queue at this business
    const activeQueue = await Queue.findOne({
      userId,
      businessId,
      status: { $in: ['waiting', 'serving'] },
    });

    if (activeQueue) {
      return res.status(400).json({
        success: false,
        message: 'You already have an active queue at this business',
      });
    }

    // Get next token number
    const lastQueue = await Queue.findOne({ businessId })
      .sort({ tokenNumber: -1 });
    const tokenNumber = (lastQueue?.tokenNumber || 0) + 1;

    // Create queue entry
    const queue = await Queue.create({
      businessId,
      userId,
      tokenNumber,
      status: 'waiting',
    });

    // Get people ahead and estimate
    const peopleAhead = await Queue.countDocuments({
      businessId,
      status: 'waiting',
      tokenNumber: { $lt: tokenNumber },
    });

    const estimatedWait = peopleAhead * business.avgServiceTime;

    res.status(201).json({
      success: true,
      tokenNumber,
      peopleAhead,
      estimatedWait,
      queueId: queue._id,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's active queue
// @route   GET /api/queue/my-active
// @access  Private
exports.getMyActiveQueue = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const queue = await Queue.findOne({
      userId,
      status: { $in: ['waiting', 'serving'] },
    }).populate('businessId');

    if (!queue) {
      return res.status(200).json({
        success: true,
        data: null,
      });
    }

    // Calculate people ahead
    const peopleAhead = await Queue.countDocuments({
      businessId: queue.businessId._id,
      status: 'waiting',
      tokenNumber: { $lt: queue.tokenNumber },
    });

    const estimatedWait =
      peopleAhead * queue.businessId.avgServiceTime;

    res.status(200).json({
      success: true,
      data: {
        queueId: queue._id,
        businessId: queue.businessId._id,
        businessName: queue.businessId.name,
        tokenNumber: queue.tokenNumber,
        status: queue.status,
        peopleAhead,
        estimatedWait,
        joinedAt: queue.joinedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get queue status
// @route   GET /api/queue/status/:queueId
// @access  Private
exports.getQueueStatus = async (req, res, next) => {
  try {
    const { queueId } = req.params;

    const queue = await Queue.findById(queueId).populate('businessId');

    if (!queue) {
      return res.status(404).json({
        success: false,
        message: 'Queue not found',
      });
    }

    // Get current serving number
    const servingQueue = await Queue.findOne({
      businessId: queue.businessId._id,
      status: 'serving',
    }).sort({ startedAt: 1 });

    // Calculate people ahead
    const peopleAhead = await Queue.countDocuments({
      businessId: queue.businessId._id,
      status: 'waiting',
      tokenNumber: { $lt: queue.tokenNumber },
    });

    const estimatedWait =
      peopleAhead * queue.businessId.avgServiceTime;

    res.status(200).json({
      success: true,
      tokenNumber: queue.tokenNumber,
      currentServing: servingQueue?.tokenNumber || null,
      peopleAhead,
      estimatedWait,
      status: queue.status,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel queue
// @route   DELETE /api/queue/cancel/:queueId
// @access  Private
exports.cancelQueue = async (req, res, next) => {
  try {
    const { queueId } = req.params;
    const userId = req.user.id;

    const queue = await Queue.findById(queueId);

    if (!queue) {
      return res.status(404).json({
        success: false,
        message: 'Queue not found',
      });
    }

    // Check if user owns this queue
    if (queue.userId.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this queue',
      });
    }

    queue.status = 'cancelled';
    await queue.save();

    res.status(200).json({
      success: true,
      message: 'Queue cancelled successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's queue history
// @route   GET /api/queue/history
// @access  Private
exports.getQueueHistory = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const history = await Queue.find({
      userId,
      status: { $in: ['completed', 'cancelled'] },
    })
      .populate('businessId', 'name location')
      .sort({ completedAt: -1 });

    res.status(200).json({
      success: true,
      count: history.length,
      data: history,
    });
  } catch (error) {
    next(error);
  }
};

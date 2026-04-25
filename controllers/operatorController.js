const Queue = require('../models/Queue');
const Business = require('../models/Business');

// @desc    Get operator's business queue
// @route   GET /api/operator/queue/:businessId
// @access  Private (operator, admin)
exports.getOperatorQueue = async (req, res, next) => {
  try {
    const { businessId } = req.params;

    // Get all queues for this business
    const waiting = await Queue.find({
      businessId,
      status: 'waiting',
    })
      .populate('userId', 'name email')
      .sort({ joinedAt: 1 });

    const serving = await Queue.findOne({
      businessId,
      status: 'serving',
    }).populate('userId', 'name email');

    const business = await Business.findById(businessId);

    res.status(200).json({
      success: true,
      business: {
        id: business._id,
        name: business.name,
        avgServiceTime: business.avgServiceTime,
      },
      serving: serving
        ? {
            id: serving._id,
            tokenNumber: serving.tokenNumber,
            user: serving.userId,
            startedAt: serving.startedAt,
          }
        : null,
      waiting: waiting.map((q) => ({
        id: q._id,
        tokenNumber: q.tokenNumber,
        user: q.userId,
        joinedAt: q.joinedAt,
      })),
      queueLength: waiting.length,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Call next customer
// @route   PUT /api/operator/call-next/:businessId
// @access  Private (operator, admin)
exports.callNextCustomer = async (req, res, next) => {
  try {
    const { businessId } = req.params;

    // Complete current serving if any
    const currentServing = await Queue.findOne({
      businessId,
      status: 'serving',
    });

    if (currentServing) {
      currentServing.status = 'completed';
      currentServing.completedAt = new Date();
      await currentServing.save();
    }

    // Get next waiting customer
    const nextQueue = await Queue.findOne({
      businessId,
      status: 'waiting',
    }).sort({ joinedAt: 1 });

    if (!nextQueue) {
      return res.status(200).json({
        success: true,
        message: 'No customers waiting',
        data: null,
      });
    }

    // Mark as serving
    nextQueue.status = 'serving';
    nextQueue.startedAt = new Date();
    await nextQueue.save();

    const populatedQueue = await Queue.findById(nextQueue._id).populate(
      'userId',
      'name email'
    );

    res.status(200).json({
      success: true,
      message: 'Customer called',
      data: {
        id: populatedQueue._id,
        tokenNumber: populatedQueue.tokenNumber,
        user: populatedQueue.userId,
        startedAt: populatedQueue.startedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Complete customer service
// @route   PUT /api/operator/complete/:queueId
// @access  Private (operator, admin)
exports.completeService = async (req, res, next) => {
  try {
    const { queueId } = req.params;

    const queue = await Queue.findById(queueId);

    if (!queue) {
      return res.status(404).json({
        success: false,
        message: 'Queue entry not found',
      });
    }

    queue.status = 'completed';
    queue.completedAt = new Date();
    await queue.save();

    res.status(200).json({
      success: true,
      message: 'Service completed',
      data: {
        id: queue._id,
        tokenNumber: queue.tokenNumber,
        completedAt: queue.completedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

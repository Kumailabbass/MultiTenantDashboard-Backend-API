const Client = require('../models/Client');
const Order = require('../models/Order');
const Invoice = require('../models/Invoice');

// @desc      Get dashboard stats
// @route     GET /api/dashboard
// @access    Private (Admin)
exports.getDashboardStats = async (req, res, next) => {
  try {
    const totalClients = await Client.countDocuments({ user: req.user.id });

    const ordersByStatus = await Order.aggregate([
      { $match: { user: req.user.id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const recentInvoices = await Invoice.find({ user: req.user.id }).sort('-issueDate').limit(5);

    const revenueStats = await Order.aggregate([
      { $match: { user: req.user.id, status: 'completed' } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          totalOrders: { $sum: 1 },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalClients,
        ordersByStatus,
        recentInvoices,
        revenueStats: revenueStats[0] || { totalRevenue: 0, totalOrders: 0 },
      },
    });
  } catch (err) {
    next(err);
  }
};

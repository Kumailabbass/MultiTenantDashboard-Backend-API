const Order = require('../models/Order');
const Invoice = require('../models/Invoice');
const Client = require('../models/Client');

// @desc      Get all orders
// @route     GET /api/orders
// @access    Private
exports.getOrders = async (req, res, next) => {
  try {
    let query;

    // Copy req.query
    const reqQuery = { ...req.query };

    // Fields to exclude
    const removeFields = ['select', 'sort', 'page', 'limit'];

    // Loop over removeFields and delete them from reqQuery
    removeFields.forEach(param => delete reqQuery[param]);

    // Create query string
    let queryStr = JSON.stringify(reqQuery);

    // Create operators ($gt, $gte, etc)
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);

    // Finding resource
    query = Order.find(JSON.parse(queryStr)).populate('clientId');

    // Select Fields
    if (req.query.select) {
      const fields = req.query.select.split(',').join(' ');
      query = query.select(fields);
    }

    // Sort
    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-createdAt');
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 25;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Order.countDocuments();

    query = query.skip(startIndex).limit(limit);

    // Executing query
    const orders = await query;

    // Pagination result
    const pagination = {};

    if (endIndex < total) {
      pagination.next = {
        page: page + 1,
        limit,
      };
    }

    if (startIndex > 0) {
      pagination.prev = {
        page: page - 1,
        limit,
      };
    }

    res.status(200).json({
      success: true,
      count: orders.length,
      pagination,
      data: orders,
    });
  } catch (err) {
    next(err);
  }
};

// @desc      Get single order
// @route     GET /api/orders/:id
// @access    Private
exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('clientId');

    if (!order) {
      return next(new Error(`Order not found with id of ${req.params.id}`));
    }

    res.status(200).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

// @desc      Create new order
// @route     POST /api/orders
// @access    Private
exports.createOrder = async (req, res, next) => {
  try {
    req.body.user = req.user.id;
    const order = await Order.create(req.body);
    res.status(201).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

// @desc      Update order
// @route     PUT /api/orders/:id
// @access    Private
exports.updateOrder = async (req, res, next) => {
  try {
    let order = await Order.findById(req.params.id);

    if (!order) {
      return next(new Error(`Order not found with id of ${req.params.id}`));
    }

    // Make sure user is order owner
    if (order.user.toString() !== req.user.id && req.user.role !== 'admin') {
        return next(new Error(`User ${req.user.id} is not authorized to update this order`));
    }

    order = await Order.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    // If order status is completed, create an invoice
    if (order.status === 'completed') {
      const client = await Client.findById(order.clientId);
      const invoice = await Invoice.create({
        invoiceNumber: `INV-${Date.now()}`,
        client: {
          name: client.name,
          email: client.email,
          phone: client.phone,
          address: client.address,
        },
        order: {
          items: order.items,
          totalAmount: order.totalAmount,
        },
        total: order.totalAmount,
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Due in 30 days
        user: req.user.id,
      });
    }

    res.status(200).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

// @desc      Delete order
// @route     DELETE /api/orders/:id
// @access    Private
exports.deleteOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return next(new Error(`Order not found with id of ${req.params.id}`));
    }

    // Make sure user is order owner
    if (order.user.toString() !== req.user.id && req.user.role !== 'admin') {
        return next(new Error(`User ${req.user.id} is not authorized to delete this order`));
    }

    order.remove();

    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    next(err);
  }
};

const Client = require('../models/Client');

// @desc      Get all clients
// @route     GET /api/clients
// @access    Private
exports.getClients = async (req, res, next) => {
  try {
    const clients = await Client.find({ user: req.user.id });
    res.status(200).json({ success: true, count: clients.length, data: clients });
  } catch (err) {
    next(err);
  }
};

// @desc      Get single client
// @route     GET /api/clients/:id
// @access    Private
exports.getClient = async (req, res, next) => {
  try {
    const client = await Client.findById(req.params.id);

    if (!client) {
      return next(new Error(`Client not found with id of ${req.params.id}`));
    }

    // Make sure user is client owner
    if (client.user.toString() !== req.user.id) {
      return next(new Error(`User ${req.user.id} is not authorized to see this client`));
    }

    res.status(200).json({ success: true, data: client });
  } catch (err) {
    next(err);
  }
};

// @desc      Create new client
// @route     POST /api/clients
// @access    Private
exports.createClient = async (req, res, next) => {
  try {
    req.body.user = req.user.id;
    const client = await Client.create(req.body);
    res.status(201).json({ success: true, data: client });
  } catch (err) {
    next(err);
  }
};

// @desc      Update client
// @route     PUT /api/clients/:id
// @access    Private
exports.updateClient = async (req, res, next) => {
  try {
    let client = await Client.findById(req.params.id);

    if (!client) {
      return next(new Error(`Client not found with id of ${req.params.id}`));
    }

    // Make sure user is client owner
    if (client.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new Error(`User ${req.user.id} is not authorized to update this client`));
    }

    client = await Client.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, data: client });
  } catch (err) {
    next(err);
  }
};

// @desc      Delete client
// @route     DELETE /api/clients/:id
// @access    Private
exports.deleteClient = async (req, res, next) => {
  try {
    const client = await Client.findById(req.params.id);

    if (!client) {
      return next(new Error(`Client not found with id of ${req.params.id}`));
    }

    // Make sure user is client owner
    if (client.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new Error(`User ${req.user.id} is not authorized to delete this client`));
    }

    // client.remove();
    await client.deleteOne();

    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    next(err);
  }
};

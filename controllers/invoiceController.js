const Invoice = require('../models/Invoice');

// @desc      Get all invoices
// @route     GET /api/invoices
// @access    Private
exports.getInvoices = async (req, res, next) => {
  try {
    const invoices = await Invoice.find({ user: req.user.id });
    res.status(200).json({ success: true, count: invoices.length, data: invoices });
  } catch (err) {
    next(err);
  }
};

// @desc      Get single invoice
// @route     GET /api/invoices/:id
// @access    Private
exports.getInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return next(new Error(`Invoice not found with id of ${req.params.id}`));
    }

    // Make sure user is invoice owner
    if (invoice.user.toString() !== req.user.id) {
        return next(new Error(`User ${req.user.id} is not authorized to see this invoice`));
    }

    res.status(200).json({ success: true, data: invoice });
  } catch (err) {
    next(err);
  }
};

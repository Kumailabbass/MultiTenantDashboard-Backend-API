const express = require('express');
const {
  getInvoices,
  getInvoice,
} = require('../controllers/invoiceController');

const router = express.Router();

const { protect } = require('../middlewares/authMiddleware');

router
  .route('/')
  .get(protect, getInvoices);

router
  .route('/:id')
  .get(protect, getInvoice);

module.exports = router;

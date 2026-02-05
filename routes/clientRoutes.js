const express = require('express');
const {
  getClients,
  getClient,
  createClient,
  updateClient,
  deleteClient,
} = require('../controllers/clientController');

const router = express.Router();

const { protect, authorize } = require('../middlewares/authMiddleware');

router
  .route('/')
  .get(protect, getClients)
  .post(protect, createClient);

router
  .route('/:id')
  .get(protect, getClient)
  .put(protect, authorize('admin'), updateClient)
  .delete(protect, authorize('admin'), deleteClient);

module.exports = router;

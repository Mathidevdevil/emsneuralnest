const express = require('express');
const router = express.Router();
const { getCustomers, createCustomer, updateCustomer, deleteCustomer } = require('../controllers/customerController');
const { exportCustomers } = require('../controllers/exportController');
const auth = require('../middleware/authMiddleware');

router.get('/export', auth, exportCustomers); // Place before /:id to avoid conflict

router.get('/', auth, getCustomers);
router.post('/', auth, createCustomer);
router.put('/:id', auth, updateCustomer);
router.delete('/:id', auth, deleteCustomer);

module.exports = router;

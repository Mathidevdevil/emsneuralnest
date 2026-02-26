const express = require('express');
const router = express.Router();
const { getDeals, createDeal, updateDeal, deleteDeal } = require('../controllers/dealController');
const auth = require('../middleware/authMiddleware');

router.get('/', auth, getDeals);
router.post('/', auth, createDeal);
router.put('/:id', auth, updateDeal);
router.delete('/:id', auth, deleteDeal);

module.exports = router;

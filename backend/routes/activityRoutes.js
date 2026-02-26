const express = require('express');
const router = express.Router();
const { getActivities, createActivity, updateActivity, deleteActivity } = require('../controllers/activityController');
const auth = require('../middleware/authMiddleware');

router.get('/', auth, getActivities);
router.post('/', auth, createActivity);
router.put('/:id', auth, updateActivity);
router.delete('/:id', auth, deleteActivity);

module.exports = router;

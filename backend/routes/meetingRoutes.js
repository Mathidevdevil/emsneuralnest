const express = require('express');
const router = express.Router();
const { getMeetings, createMeeting, deleteMeeting } = require('../controllers/meetingController');
const auth = require('../middleware/authMiddleware');

router.get('/', auth, getMeetings);
router.post('/', auth, createMeeting);
router.delete('/:id', auth, deleteMeeting);

module.exports = router;

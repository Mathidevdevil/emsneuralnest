const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { checkIn, checkOut, getAttendance, getStatusToday, updateAttendance, deleteAttendance } = require('../controllers/attendanceController');

router.post('/checkin', auth, checkIn);
router.post('/checkout', auth, checkOut);
router.get('/', auth, getAttendance);
router.get('/today', auth, getStatusToday);
router.put('/:id', auth, updateAttendance);
router.delete('/:id', auth, deleteAttendance);

module.exports = router;

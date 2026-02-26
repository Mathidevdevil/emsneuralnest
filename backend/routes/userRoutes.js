const express = require('express');
const router = express.Router();

const auth = require('../middleware/authMiddleware');
const checkRole = require('../middleware/roleMiddleware');

const upload = require('../middleware/uploadMiddleware');
const { getUsers, createUser, updateUser, updateUserProfile, deleteUser, uploadProfilePhoto } = require('../controllers/userController');

router.get('/', auth, checkRole(['admin']), getUsers);
router.post('/', auth, checkRole(['admin']), createUser);
router.put('/profile', auth, updateUserProfile); // Self update
router.put('/:id', auth, checkRole(['admin']), updateUser); // Admin update others
router.delete('/:id', auth, checkRole(['admin']), deleteUser);
router.post('/upload', auth, upload.single('image'), uploadProfilePhoto);

module.exports = router;

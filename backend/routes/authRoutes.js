const express = require('express');
const router = express.Router();
const { register, login, contactAdmin } = require('../controllers/authController');
const auth = require('../middleware/authMiddleware');
const User = require('../models/User');

router.get('/seed', async (req, res) => {
    try {
        const seedDB = require('../seed');
        await seedDB();
        res.json({ msg: 'Database seeded successfully. You can now login with admin@example.com' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.post('/register', register); // Ideally protected or initial setup
router.post('/login', login);
router.post('/contact-admin', contactAdmin);
router.get('/me', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.json(user);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

module.exports = router;

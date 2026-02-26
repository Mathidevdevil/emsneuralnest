const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sendEmail = require('../config/emailService');

exports.register = async (req, res) => {
    const { name, email, password, role } = req.body;
    try {
        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ msg: 'User already exists' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        user = new User({ name, email, password: hashedPassword, role });
        await user.save();

        // Send Welcome Email
        const subject = 'Welcome to NeuralNest Portal - Your Login Credentials';
        const message = `
        Hello ${name},

        Welcome to NeuralNest! Your account has been created successfully.

        Here are your login credentials:
        Email: ${email}
        Password: ${password}

        Please login and change your password immediately.

        Login Link: ${process.env.CLIENT_URL || 'http://localhost:5173'}

        Regards,
        NeuralNest Admin Team
        `;

        try {
            await sendEmail(email, subject, message);
            console.log(`Welcome email sent to ${email}`);
        } catch (emailErr) {
            console.error('Failed to send welcome email:', emailErr);
            // Don't fail the registration if email fails, but log it
        }

        const payload = { user: { id: user.id, role: user.role } };
        jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '5d' }, (err, token) => {
            if (err) throw err;
            res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
        });
    } catch (err) {
        res.status(500).send('Server error');
    }
};

exports.login = async (req, res) => {
    const { email, password } = req.body;
    try {
        let user = await User.findOne({ email });
        if (!user) return res.status(400).json({ msg: 'Invalid Credentials' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ msg: 'Invalid Credentials' });

        const payload = { user: { id: user.id, role: user.role } };
        jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '5d' }, (err, token) => {
            if (err) throw err;
            res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
        });
    } catch (err) {
        console.error('Login Error:', err);
        res.status(500).send('Server error');
    }
};

// const sendEmail = require('../config/emailService'); // Moved to top

exports.contactAdmin = async (req, res) => {
    const { name, email, message } = req.body;
    try {
        const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com'; // Fallback or env

        const subject = `New Access Request from ${name}`;
        const text = `
        You have received a new access request/message from the Login page.
        
        Name: ${name}
        Email: ${email}
        
        Message:
        ${message}
        `;

        await sendEmail(adminEmail, subject, text);
        res.json({ msg: 'Request sent to admin' });
    } catch (err) {
        res.status(500).send('Server Error: Failed to send email');
    }
};

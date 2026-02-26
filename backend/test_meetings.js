require('dotenv').config();
const mongoose = require('mongoose');
const { createMeeting } = require('./controllers/meetingController');
const User = require('./models/User');
const Meeting = require('./models/Meeting');

// Mock request and response objects
const req = {
    body: {
        title: 'Test Meeting for Email',
        description: 'Testing if email sends correctly',
        scheduledAt: new Date(),
        link: 'http://test-meeting.com'
    },
    user: {
        id: null // Will be set after finding/creating an admin
    }
};

const res = {
    json: (data) => console.log('Response JSON:', data),
    status: (code) => ({
        send: (msg) => console.log(`Response Status ${code}:`, msg),
        json: (data) => console.log(`Response Status ${code} JSON:`, data)
    })
};

const runTest = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('DB Connected');

        // Ensure we have a user to send email TO and FROM
        let admin = await User.findOne({ email: 'admin@example.com' });
        if (!admin) {
            console.log('No admin found, creating temp admin for test...');
            // In a real scenario we'd create one, but for this test we rely on existing seed
        }

        if (admin) {
            req.user.id = admin._id;
            console.log('Simulating meeting creation...');
            await createMeeting(req, res);
        } else {
            console.error('Cannot run test: No admin user found.');
        }

        // Wait a bit for async email logs
        setTimeout(() => {
            console.log('Test complete. Check logs above for "Mock Email Sent" or actual email success.');
            process.exit(0);
        }, 3000);

    } catch (err) {
        console.error('Test Failed:', err);
        process.exit(1);
    }
};

runTest();

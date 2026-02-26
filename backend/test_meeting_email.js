require('dotenv').config();
const mongoose = require('mongoose');
const dns = require('dns');
const User = require('./models/User');
const sendEmail = require('./config/emailService');

// Fix for Windows DNS resolution
dns.setServers(['8.8.8.8', '8.8.4.4']);

const testMeetingEmail = async () => {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB');

        // Fetch all users
        const users = await User.find({}, 'email name');
        console.log(`\nFound ${users.length} users:`);
        users.forEach(u => console.log(`  - ${u.name} (${u.email})`));

        // Get all emails
        const recipientEmails = users.map(user => user.email).filter(email => email);
        console.log(`\nRecipient emails: ${recipientEmails.join(', ')}`);

        if (recipientEmails.length === 0) {
            console.log('❌ No users found to send emails to!');
            process.exit(1);
        }

        // Simulate meeting email
        const emailSubject = 'Test Meeting: Email Functionality Check';
        const emailMessage = `
        A new meeting has been scheduled.
        
        Title: Test Meeting
        Description: This is a test to verify email functionality
        Date & Time: ${new Date().toLocaleString()}
        Link: https://meet.google.com/test
        
        Please mark your calendars.
        `;

        console.log('\nSending test meeting email...');
        await sendEmail(recipientEmails, emailSubject, emailMessage);
        console.log('✅ Meeting email sent successfully!');

        process.exit(0);
    } catch (err) {
        console.error('❌ Error:', err);
        process.exit(1);
    }
};

testMeetingEmail();

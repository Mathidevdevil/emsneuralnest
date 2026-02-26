require('dotenv').config();
const sendEmail = require('./config/emailService');

const runTest = async () => {
    console.log('Testing Email Configuration...');
    console.log(`User: ${process.env.EMAIL_USER}`);
    // Obfuscate password for log
    console.log(`Pass: ${process.env.EMAIL_PASS ? '********' : 'Not Set'}`);

    try {
        await sendEmail(
            [process.env.EMAIL_USER, 'test_recipient@example.com'], // Send to self and a dummy
            'Test Meeting Email (Array)',
            'This is a test to verify sending to multiple recipients via array.'
        );
        console.log('✅ Test Email Sent Successfully!');
    } catch (error) {
        console.error('❌ Test Failed:', error.message);
    }
};

runTest();

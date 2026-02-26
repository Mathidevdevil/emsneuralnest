const nodemailer = require('nodemailer');

const sendEmail = async (to, subject, text) => {
    try {
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
            console.warn('⚠️ No EMAIL_USER/PASS found in environment variables. Email will be logged to console only.');
            console.log(`
            📧 [MOCK EMAIL SENT]
            From: ${process.env.EMAIL_USER || 'no-reply@crm-app.com'}
            To: ${to}
            Subject: ${subject}
            Body:
            ${text}
            ------------------------
            `);
            return; // Exit early if no credentials
        }

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to,
            subject,
            text
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('✅ Email sent successfully:', info.response);
    } catch (error) {
        const fs = require('fs');
        const logMsg = `
        ----------------------------------------
        Time: ${new Date().toISOString()}
        Error: ${error.message}
        Code: ${error.code}
        Response: ${error.response}
        Command: ${error.command}
        Stack: ${error.stack}
        ----------------------------------------
        `;
        fs.appendFileSync('email_error.log', logMsg);
        console.error('❌ Error sending email:', error);
        // Do not throw in production if email fails, just log it so the request doesn't crash the user experience
        // But for "Contact Admin" specifically, we might want to know.
        // Let's rethrow for now so the frontend gets an error.
        throw new Error('Email sending failed: ' + error.message);
    }
};

module.exports = sendEmail;

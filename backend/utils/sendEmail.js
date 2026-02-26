const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
    // Create a transporter
    // We will use a generic SMTP service (like Gmail) for this example
    // The user needs to provide these environment variables
    const transporter = nodemailer.createTransport({
        service: process.env.EMAIL_SERVICE || 'gmail', // Default to Gmail
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS.replace(/\s+/g, '')
        }
    });

    // Define email options
    const mailOptions = {
        from: `${process.env.FROM_NAME || 'NeuralNest Portal'} <${process.env.FROM_EMAIL || process.env.EMAIL_USER}>`,
        to: options.email,
        subject: options.subject,
        text: options.message,
        // html: options.html // Optional: for HTML emails
    };

    // Send the email
    await transporter.sendMail(mailOptions);
};

module.exports = sendEmail;

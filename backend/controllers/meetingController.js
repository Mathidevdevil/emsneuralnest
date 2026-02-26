const Meeting = require('../models/Meeting');
const User = require('../models/User');
const sendEmail = require('../config/emailService');

exports.getMeetings = async (req, res) => {
    try {
        // Fetch all meetings, sorted by scheduled date (nearest first)
        const meetings = await Meeting.find()
            .populate('createdBy', 'name')
            .sort({ scheduledAt: 1 });
        res.json(meetings);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

exports.createMeeting = async (req, res) => {
    const { title, description, scheduledAt, link } = req.body;
    try {
        const newMeeting = new Meeting({
            title,
            description,
            scheduledAt,
            link,
            createdBy: req.user.id
        });
        const meeting = await newMeeting.save();

        // Populate creator details to return consistent data
        await meeting.populate('createdBy', 'name');

        res.json(meeting);

        // Send Email Notification to ALL employees and admins
        const users = await User.find({}, 'email'); // Get all user emails
        const recipientEmails = users.map(user => user.email).filter(email => email); // Filter out any nulls

        if (recipientEmails.length > 0) {
            const emailSubject = `New Meeting Scheduled: ${title}`;
            const emailMessage = `
            A new meeting has been scheduled.
            
            Title: ${title}
            Description: ${description}
            Date & Time: ${new Date(scheduledAt).toLocaleString()}
            Link: ${link}
            
            Please mark your calendars.
            `;

            try {
                // We can send individual emails or one bulk email (BCC is better for privacy, but to-array works for small teams)
                // For simplicity/privacy, let's use the 'to' field as a comma-separated string or array.
                // Nodemailer supports array of emails in 'to'.
                // Nodemailer supports array of emails in 'to'.
                // Send email to all recipients
                // sendEmail(to, subject, text)
                console.log('Sending email to recipients:', recipientEmails);
                await sendEmail(recipientEmails, emailSubject, emailMessage);
                console.log('Meeting notification execution initiated');
            } catch (emailErr) {
                console.error('Failed to send email notification:', emailErr);
                // We don't want to fail the request if email fails, just log it.
            }
        }

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

exports.deleteMeeting = async (req, res) => {
    try {
        const meeting = await Meeting.findById(req.params.id);
        if (!meeting) return res.status(404).json({ msg: 'Meeting not found' });

        // Check ownership or admin role
        if (meeting.createdBy.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({ msg: 'Not authorized' });
        }

        // Send Email Notification to ALL employees and admins about CANCELLATION
        const users = await User.find({}, 'email');
        const recipientEmails = users.map(user => user.email).filter(email => email);

        if (recipientEmails.length > 0) {
            const emailSubject = `Meeting Cancelled: ${meeting.title}`;
            const emailMessage = `
            The following meeting has been cancelled:
            
            Title: ${meeting.title}
            Description: ${meeting.description}
            Originally Scheduled: ${new Date(meeting.scheduledAt).toLocaleString()}
            
            Please remove it from your calendars.
            `;

            try {
                await sendEmail(recipientEmails, emailSubject, emailMessage);
                console.log('Meeting cancellation email sent');
            } catch (emailErr) {
                console.error('Failed to send cancellation email:', emailErr);
            }
        }

        await meeting.deleteOne();
        res.json({ msg: 'Meeting removed and cancellation email sent' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

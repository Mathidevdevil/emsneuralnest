const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    date: {
        type: String, // format YYYY-MM-DD for easier querying
        required: true
    },
    status: {
        type: String,
        enum: ['Present', 'Absent', 'Leave'],
        default: 'Absent'
    },
    checkIn: {
        type: Date
    },
    checkOut: {
        type: Date
    },
    workDuration: {
        type: Number, // in minutes
        default: 0
    }
}, { timestamps: true });

// Compound index to ensure one record per user per day
AttendanceSchema.index({ user: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', AttendanceSchema);

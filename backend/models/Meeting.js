const mongoose = require('mongoose');

const MeetingSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String },
    scheduledAt: { type: Date, required: true },
    link: { type: String }, // Optional meeting link (Zoom, Meet, etc.)
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Meeting', MeetingSchema);

const mongoose = require('mongoose');

const ActivitySchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['Development', 'Design', 'Testing', 'Meeting', 'Deployment', 'Other'],
        required: true
    },
    title: { type: String, required: true },
    description: { type: String },
    // relatedTo and onModel removed/deprecated for project use case
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Activity', ActivitySchema);

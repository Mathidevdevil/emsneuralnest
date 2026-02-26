const mongoose = require('mongoose');

const DealSchema = new mongoose.Schema({
    title: { type: String, required: true },
    value: { type: Number, required: true },
    stage: {
        type: String,
        enum: ['Prospect', 'Negotiation', 'Closed Won', 'Closed Lost'],
        default: 'Prospect'
    },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Deal', DealSchema);

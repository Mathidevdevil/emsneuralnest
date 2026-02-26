const Lead = require('../models/Lead');

exports.getLeads = async (req, res) => {
    try {
        const leads = await Lead.find().populate('assignedTo', 'name email');
        res.json(leads);
    } catch (err) {
        res.status(500).send('Server Error');
    }
};

exports.createLead = async (req, res) => {
    const { name, email, phone, status, assignedTo } = req.body;
    try {
        const newLead = new Lead({
            name, email, phone, status, assignedTo
        });
        const lead = await newLead.save();
        res.json(lead);
    } catch (err) {
        res.status(500).send('Server Error');
    }
};

exports.updateLead = async (req, res) => {
    const { name, email, phone, status, assignedTo } = req.body;
    try {
        let lead = await Lead.findById(req.params.id);
        if (!lead) return res.status(404).json({ msg: 'Lead not found' });

        lead = await Lead.findByIdAndUpdate(req.params.id,
            { $set: { name, email, phone, status, assignedTo } },
            { new: true });
        res.json(lead);
    } catch (err) {
        res.status(500).send('Server Error');
    }
};

exports.deleteLead = async (req, res) => {
    try {
        let lead = await Lead.findById(req.params.id);
        if (!lead) return res.status(404).json({ msg: 'Lead not found' });

        await Lead.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Lead removed' });
    } catch (err) {
        res.status(500).send('Server Error');
    }
};

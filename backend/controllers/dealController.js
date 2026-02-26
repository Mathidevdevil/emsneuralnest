const Deal = require('../models/Deal');

exports.getDeals = async (req, res) => {
    try {
        const deals = await Deal.find()
            .populate('customer', 'name email company')
            .populate('assignedTo', 'name email');
        res.json(deals);
    } catch (err) {
        res.status(500).send('Server Error');
    }
};

exports.createDeal = async (req, res) => {
    const { title, value, stage, customer, assignedTo } = req.body;
    try {
        const newDeal = new Deal({
            title, value, stage, customer, assignedTo
        });
        const deal = await newDeal.save();
        res.json(deal);
    } catch (err) {
        res.status(500).send('Server Error');
    }
};

exports.updateDeal = async (req, res) => {
    const { title, value, stage, customer, assignedTo } = req.body;
    try {
        let deal = await Deal.findById(req.params.id);
        if (!deal) return res.status(404).json({ msg: 'Deal not found' });

        deal = await Deal.findByIdAndUpdate(req.params.id,
            { $set: { title, value, stage, customer, assignedTo } },
            { new: true });
        res.json(deal);
    } catch (err) {
        res.status(500).send('Server Error');
    }
};

exports.deleteDeal = async (req, res) => {
    try {
        let deal = await Deal.findById(req.params.id);
        if (!deal) return res.status(404).json({ msg: 'Deal not found' });

        await Deal.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Deal removed' });
    } catch (err) {
        res.status(500).send('Server Error');
    }
};

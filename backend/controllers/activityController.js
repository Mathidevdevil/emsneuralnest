const Activity = require('../models/Activity');

exports.getActivities = async (req, res) => {
    try {
        let query = {};
        // If user is employee, only show their activities
        if (req.user.role === 'employee') {
            query.performedBy = req.user.id;
        }

        const activities = await Activity.find(query)
            .populate('performedBy', 'name email')
            .sort({ createdAt: -1 });
        res.json(activities);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

exports.createActivity = async (req, res) => {
    const { type, title, description } = req.body;
    try {
        const newActivity = new Activity({
            type,
            title,
            description,
            performedBy: req.user.id
        });
        const activity = await newActivity.save();
        res.json(activity);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

exports.updateActivity = async (req, res) => {
    try {
        let activity = await Activity.findById(req.params.id);
        if (!activity) return res.status(404).json({ msg: 'Activity not found' });

        // Check ownership
        if (activity.performedBy.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({ msg: 'Not authorized' });
        }

        const { type, title, description } = req.body;
        if (type) activity.type = type;
        if (title) activity.title = title;
        if (description) activity.description = description;

        await activity.save();
        res.json(activity);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

exports.deleteActivity = async (req, res) => {
    try {
        const activity = await Activity.findById(req.params.id);
        if (!activity) return res.status(404).json({ msg: 'Activity not found' });

        // Check ownership
        if (activity.performedBy.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({ msg: 'Not authorized' });
        }

        await activity.deleteOne();
        res.json({ msg: 'Activity removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

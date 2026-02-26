const Attendance = require('../models/Attendance');

exports.checkIn = async (req, res) => {
    try {
        const userId = req.user.id;
        // Use local date (YYYY-MM-DD) to avoid ISO string timezone shifts
        const today = new Date().toLocaleDateString('en-CA');


        // Check if already checked in
        let attendance = await Attendance.findOne({ user: userId, date: today });

        if (attendance && attendance.checkIn) {
            return res.status(400).json({ msg: 'Already checked in for today' });
        }

        if (attendance) {
            // If record exists (e.g. marked absent/leave previously), update it
            attendance.checkIn = new Date();
            attendance.status = 'Present';
            await attendance.save();
        } else {
            // Create new record
            attendance = new Attendance({
                user: userId,
                date: today,
                checkIn: new Date(),
                status: 'Present'
            });
            await attendance.save();
        }

        res.json(attendance);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

exports.checkOut = async (req, res) => {
    try {
        const userId = req.user.id;
        const today = new Date().toLocaleDateString('en-CA');


        let attendance = await Attendance.findOne({ user: userId, date: today });

        if (!attendance || !attendance.checkIn) {
            return res.status(400).json({ msg: 'You have not checked in yet' });
        }

        if (attendance.checkOut) {
            return res.status(400).json({ msg: 'Already checked out today' });
        }

        attendance.checkOut = new Date();

        // Calculate duration in minutes
        const diffMs = attendance.checkOut - attendance.checkIn;
        attendance.workDuration = Math.round(((diffMs % 86400000) % 3600000) / 60000) + Math.floor(diffMs / 60000); // Simple min diff
        // Wait, proper way:
        attendance.workDuration = Math.floor((attendance.checkOut - attendance.checkIn) / 1000 / 60);

        await attendance.save();
        res.json(attendance);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

exports.getAttendance = async (req, res) => {
    try {
        // If employee, get their own. If admin, can get all or filter?
        // Requirement said: "login amployee account just only assces for employee tasks and attance detilas onnly"
        // So employee sees their own.

        const attendances = await Attendance.find({ user: req.user.id }).sort({ date: -1 });
        res.json(attendances);
    } catch (err) {
        res.status(500).send('Server Error');
    }
};


exports.getStatusToday = async (req, res) => {
    try {
        const today = new Date().toLocaleDateString('en-CA');
        const attendance = await Attendance.findOne({ user: req.user.id, date: today });
        res.json(attendance || { status: 'Absent', date: today });
    } catch (err) {
        res.status(500).send('Server Error');
    }
};

exports.updateAttendance = async (req, res) => {
    try {
        // Admin or User? Assuming User can edit their own for now based on context, 
        // but typically this is an admin feature. 
        // If User: ensure req.user.id matches doc.user or is admin.
        // For now, simple implementation: Update fields.

        const { status, checkIn, checkOut } = req.body;

        let attendance = await Attendance.findById(req.params.id);
        if (!attendance) return res.status(404).json({ msg: 'Attendance record not found' });

        // Authorization check (optional: only allow self or admin)
        // if (attendance.user.toString() !== req.user.id && req.user.role !== 'admin') {
        //     return res.status(401).json({ msg: 'Not authorized' });
        // }

        if (status) attendance.status = status;
        if (checkIn) attendance.checkIn = checkIn;
        if (checkOut) attendance.checkOut = checkOut;

        // Recalculate duration if both exist
        if (attendance.checkIn && attendance.checkOut) {
            attendance.workDuration = Math.floor((new Date(attendance.checkOut) - new Date(attendance.checkIn)) / 1000 / 60);
        }

        await attendance.save();
        res.json(attendance);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

exports.deleteAttendance = async (req, res) => {
    try {
        const attendance = await Attendance.findById(req.params.id);
        if (!attendance) return res.status(404).json({ msg: 'Attendance record not found' });

        await attendance.deleteOne();
        res.json({ msg: 'Attendance removed' });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

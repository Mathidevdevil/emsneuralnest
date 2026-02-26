const Customer = require('../models/Customer');

exports.getCustomers = async (req, res) => {
    try {
        const customers = await Customer.find().populate('assignedTo', 'name email');
        res.json(customers);
    } catch (err) {
        res.status(500).send('Server Error');
    }
};

exports.createCustomer = async (req, res) => {
    const { name, email, phone, company, address, assignedTo } = req.body;
    try {
        const newCustomer = new Customer({
            name, email, phone, company, address, assignedTo
        });
        const customer = await newCustomer.save();
        res.json(customer);
    } catch (err) {
        res.status(500).send('Server Error');
    }
};

exports.updateCustomer = async (req, res) => {
    const { name, email, phone, company, address, status, assignedTo } = req.body;
    try {
        let customer = await Customer.findById(req.params.id);
        if (!customer) return res.status(404).json({ msg: 'Customer not found' });

        customer = await Customer.findByIdAndUpdate(req.params.id,
            { $set: { name, email, phone, company, address, status, assignedTo } },
            { new: true });
        res.json(customer);
    } catch (err) {
        res.status(500).send('Server Error');
    }
};

exports.deleteCustomer = async (req, res) => {
    try {
        let customer = await Customer.findById(req.params.id);
        if (!customer) return res.status(404).json({ msg: 'Customer not found' });

        await Customer.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Customer removed' });
    } catch (err) {
        res.status(500).send('Server Error');
    }
};

const Customer = require('../models/Customer');
const xlsx = require('xlsx');

exports.exportCustomers = async (req, res) => {
    try {
        const customers = await Customer.find().lean(); // lean() for plain JS objects

        const data = customers.map(customer => ({
            Name: customer.name,
            Email: customer.email,
            Phone: customer.phone,
            Company: customer.company,
            Address: customer.address,
            Status: customer.status,
            Created_At: customer.createdAt ? customer.createdAt.toISOString() : ''
        }));

        const wb = xlsx.utils.book_new();
        const ws = xlsx.utils.json_to_sheet(data);
        xlsx.utils.book_append_sheet(wb, ws, 'Customers');

        const buffer = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });

        res.setHeader('Content-Disposition', 'attachment; filename="customers.xlsx"');
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.send(buffer);

    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

const mongoose = require('mongoose');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

const seedDB = async () => {
    try {
        const userExists = await User.findOne({ email: 'neuralnest.dev@gmail.com' });
        if (userExists) {
            console.log('Admin user already exists');
            return;
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password123', salt);

        const newUser = new User({
            name: 'Admin User',
            email: 'neuralnest.dev@gmail.com',
            password: hashedPassword,
            role: 'admin'
        });

        await newUser.save();
        console.log('Default Admin User Created: neuralnest.dev@gmail.com / password123');

        // Create dummy employees for testing email functionality
        const employees = [
            { name: 'Employee One', email: 'employee1@test.com', password: hashedPassword, role: 'employee' },
            { name: 'Employee Two', email: 'employee2@test.com', password: hashedPassword, role: 'employee' }
        ];

        for (const emp of employees) {
            const empExists = await User.findOne({ email: emp.email });
            if (!empExists) {
                await new User(emp).save();
                console.log(`Dummy Employee Created: ${emp.email}`);
            }
        }
    } catch (err) {
        console.error('Seeding error:', err.message);
    }
};

module.exports = seedDB;

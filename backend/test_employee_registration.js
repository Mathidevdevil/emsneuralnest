const axios = require('axios');
require('dotenv').config();

const testEmployeeRegistration = async () => {
    const API_URL = 'http://localhost:5000/api/auth/register';

    // Randomize email to avoid "User already exists" error
    const randomId = Math.floor(Math.random() * 10000);
    const newEmployee = {
        name: `Test Employee ${randomId}`,
        email: `newemployee${randomId}@test.com`,
        password: 'password123',
        role: 'employee'
    };

    console.log(`Attempting to register new employee: ${newEmployee.email}`);

    try {
        const response = await axios.post(API_URL, newEmployee);
        console.log('✅ Registration Successful!');
        console.log('Response:', response.data);
        console.log('\n👀 CHECK BACKEND LOGS NOW. You should see "Welcome email sent to..."');
    } catch (error) {
        console.error('❌ Registration Failed:', error.response ? error.response.data : error.message);
    }
};

testEmployeeRegistration();

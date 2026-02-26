const BASE_URL = 'http://localhost:5000/api';

async function createFixedEmployee() {
    try {
        // 1. Login Admin
        const adminLoginRes = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'admin@example.com', password: 'password123' })
        });
        const adminData = await adminLoginRes.json();
        const adminToken = adminData.token;

        // 2. Create Employee
        const createEmpRes = await fetch(`${BASE_URL}/users`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${adminToken}`
            },
            body: JSON.stringify({
                name: 'Demo Employee',
                email: 'employee@example.com',
                password: 'password123',
                role: 'employee'
            })
        });

        if (createEmpRes.ok) {
            console.log('✅ Created employee@example.com');
        } else {
            console.log('⚠️ Failed to create (maybe already exists):', createEmpRes.status);
        }
    } catch (err) {
        console.error('Error:', err);
    }
}

createFixedEmployee();

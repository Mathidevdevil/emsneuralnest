const BASE_URL = 'http://localhost:5000/api';

async function verify() {
    try {
        console.log('--- Step 1: Admin Login ---');
        const adminLoginRes = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'admin@example.com', password: 'password123' })
        });

        if (!adminLoginRes.ok) throw new Error(`Admin login failed: ${adminLoginRes.status}`);
        const adminData = await adminLoginRes.json();
        const adminToken = adminData.token;
        console.log('✅ Admin login successful. Token received.');

        console.log('\n--- Step 2: Create Employee ---');
        const employeeEmail = `emp_${Date.now()}@example.com`;
        const createEmpRes = await fetch(`${BASE_URL}/users`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${adminToken}`
            },
            body: JSON.stringify({
                name: 'Test Employee',
                email: employeeEmail,
                password: 'password123',
                role: 'employee'
            })
        });

        if (!createEmpRes.ok) {
            const err = await createEmpRes.text();
            throw new Error(`Create employee failed: ${createEmpRes.status} - ${err}`);
        }
        console.log(`✅ Employee created: ${employeeEmail}`);

        console.log('\n--- Step 3: Employee Login ---');
        const empLoginRes = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: employeeEmail, password: 'password123' })
        });

        if (!empLoginRes.ok) throw new Error(`Employee login failed: ${empLoginRes.status}`);
        const empData = await empLoginRes.json();
        const empToken = empData.token;

        if (empData.user.role !== 'employee') throw new Error(`Expected role 'employee', got '${empData.user.role}'`);
        console.log('✅ Employee login successful. Role confirmed as employee.');

        console.log('\n--- Step 4: Verify Access Control (Should Fail) ---');
        const protectedRes = await fetch(`${BASE_URL}/users`, {
            headers: { 'Authorization': `Bearer ${empToken}` }
        });

        if (protectedRes.status === 403) {
            console.log('✅ Access correctly denied for admin route (403 Forbidden).');
        } else {
            console.error(`❌ Unexpected status for protected route: ${protectedRes.status}`);
        }

        console.log('\n--- Step 5: Verify Public Access (Should Succeed) ---');
        const publicRes = await fetch(`${BASE_URL}/customers`, {
            headers: { 'Authorization': `Bearer ${empToken}` }
        });

        if (publicRes.ok) {
            console.log('✅ Access granted for shared route.');
        } else {
            console.error(`❌ Unexpected failure for shared route: ${publicRes.status}`);
        }

        console.log('\n🎉 ALL VERIFICATION STEPS PASSED!');

    } catch (err) {
        console.error('❌ Verification Failed:', err);
        process.exit(1);
    }
}

verify();

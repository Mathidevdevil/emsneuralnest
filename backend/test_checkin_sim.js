const BASE_URL = 'http://127.0.0.1:5000/api';

async function simulateCheckIn() {
    try {
        console.log('--- Simulating Employee Login ---');
        const loginRes = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'employee@example.com', password: 'password123' })
        });

        console.log(`Login Status: ${loginRes.status}`);
        const loginData = await loginRes.json();
        const token = loginData.token;

        console.log('\n--- Checking Health ---');
        const healthRes = await fetch('http://127.0.0.1:5000/health');
        console.log('Health Status:', healthRes.status);

        console.log('\n--- Checking Customers Route ---');
        const custRes = await fetch(`${BASE_URL}/customers`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        console.log('Customers Status:', custRes.status);

        console.log('\n--- Checking Test-Route ---');
        const testRes = await fetch(`${BASE_URL}/test-route`);
        const testData = await testRes.json();
        console.log('Test Route Status:', testRes.status, testData);

        if (!token) {
            console.error('Login failed:', loginData);
            return;
        }
        console.log('✅ Logged in.');

        console.log('\n--- Attempting Check-In ---');
        const checkInRes = await fetch(`${BASE_URL}/attendance/checkin`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        console.log(`Check-in Status: ${checkInRes.status}`);
        const checkInText = await checkInRes.text();
        console.log('Check-in Raw Body:', checkInText);

        console.log('\n--- Checking Today Status ---');
        const statusRes = await fetch(`${BASE_URL}/attendance/today`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        console.log(`Status Check: ${statusRes.status}`);
        const statusText = await statusRes.text();
        console.log('Status Raw Body:', statusText);

    } catch (err) {
        console.error('❌ Error during simulation:', err.stack);
    }
}

simulateCheckIn();

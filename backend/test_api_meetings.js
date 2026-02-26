const http = require('http');

const postRequest = (path, data, token = null) => {
    return new Promise((resolve, reject) => {
        const postData = JSON.stringify(data);
        const options = {
            hostname: 'localhost',
            port: 5000,
            path: path,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(postData)
            }
        };

        if (token) {
            options.headers['Authorization'] = `Bearer ${token}`;
        }

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(body);
                    resolve({ status: res.statusCode, body: parsed });
                } catch (e) {
                    resolve({ status: res.statusCode, body });
                }
            });
        });

        req.on('error', (e) => reject(e));
        req.write(postData);
        req.end();
    });
};

const runTest = async () => {
    try {
        console.log('Registering new user...');
        const regRes = await postRequest('/api/auth/register', {
            name: 'Test User',
            email: 'test.recipient@example.com',
            password: 'password123',
            role: 'employee'
        });

        if (regRes.status !== 200 && regRes.status !== 400) { // 400 if already exists is fine
            console.error('Registration Failed:', regRes.body);
            // Proceed to login anyway
        }

        console.log('Logging in...');
        const loginRes = await postRequest('/api/auth/login', {
            email: 'test.recipient@example.com',
            password: 'password123'
        });

        if (loginRes.status !== 200) {
            console.error('Login Failed:', loginRes.body);
            process.exit(1);
        }

        const token = loginRes.body.token;
        console.log('Login Successful. Token received.');

        console.log('Creating Meeting...');
        const meetingRes = await postRequest('/api/meetings', {
            title: 'Email Test Meeting',
            description: 'Testing email notification',
            scheduledAt: new Date().toISOString(),
            link: 'http://example.com'
        }, token);

        console.log('Meeting Creation Status:', meetingRes.status);
        console.log('Response:', meetingRes.body);

        if (meetingRes.status === 200) {
            console.log('✅ Meeting created successfully.');
            const meetingId = meetingRes.body._id;

            console.log(`Deleting Meeting ID: ${meetingId}...`);
            const deleteRes = await new Promise((resolve, reject) => {
                const options = {
                    hostname: 'localhost',
                    port: 5000,
                    path: `/api/meetings/${meetingId}`,
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                };
                const req = http.request(options, (res) => {
                    let body = '';
                    res.on('data', (chunk) => body += chunk);
                    res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(body) }));
                });
                req.on('error', reject);
                req.end();
            });

            console.log('Delete Status:', deleteRes.status);
            console.log('Delete Response:', deleteRes.body);

            if (deleteRes.status === 200) {
                console.log('✅ Meeting deleted successfully. Check server terminal for cancellation email logs.');
            } else {
                console.error('❌ Meeting deletion failed.');
            }
        } else {
            console.error('❌ Meeting creation failed.');
        }

    } catch (err) {
        console.error('Test Script Error:', err);
    }
};

runTest();

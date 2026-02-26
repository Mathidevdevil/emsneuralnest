const BASE_URL = 'http://127.0.0.1:5000/api';

async function verifyEmail() {
    try {
        console.log('--- Step 1: Send Contact Request ---');
        const res = await fetch(`${BASE_URL}/auth/contact-admin`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'Test User',
                email: 'test@example.com',
                message: 'This is a test message to verify email functionality.'
            })
        });

        if (!res.ok) {
            const err = await res.json();
            throw new Error(`Request failed: ${res.status} - ${err.msg || res.statusText}`);
        }

        const data = await res.json();
        console.log('✅ Response:', data);
        console.log('🎉 Email verification request sent successfully. Check backend console for mock email log.');

    } catch (err) {
        console.error('❌ Verification Failed:', err);
    }
}

verifyEmail();

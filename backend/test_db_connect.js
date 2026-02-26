require('dotenv').config();
const mongoose = require('mongoose');
const dns = require('dns');

// Fix for Windows DNS resolution issues with mongodb+srv://
dns.setServers(['8.8.8.8', '8.8.4.4']);

const testDB = async () => {
    try {
        console.log('Connecting to MongoDB Atlas...');
        console.log('URI:', process.env.MONGO_URI);
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB Atlas successfully!');
        process.exit(0);
    } catch (err) {
        console.error('❌ Connection Failed:', err);
        process.exit(1);
    }
};

testDB();

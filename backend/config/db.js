const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const dns = require('dns');

// Fix for Windows DNS resolution issues with mongodb+srv://
// This ensures Node.js uses reliable DNS servers (Google DNS) for SRV record lookups
// ONLY apply this on Windows development environment to avoid breaking Vercel (Linux) DNS
// if (process.platform === 'win32') {
//     dns.setServers(['8.8.8.8', '8.8.4.4']);
// }

const connectDB = async () => {
    if (!process.env.MONGO_URI) {
        console.error('FATAL ERROR: MONGO_URI is not defined.');
        process.exit(1);
    }

    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected...');
        return false; // Not in-memory
    } catch (err) {
        console.error('Failed to connect to MongoDB:', err.message);
        // Only use memory server in development if absolutely necessary, but never in production
        if (process.env.NODE_ENV === 'development') {
            console.log('Attempting to start in-memory MongoDB server (DEV ONLY)...');
            try {
                const mongoServer = await MongoMemoryServer.create();
                const uri = mongoServer.getUri();
                await mongoose.connect(uri);
                console.log(`Connected to in-memory MongoDB at ${uri}`);
                return true; // Is in-memory
            } catch (memErr) {
                console.error('Failed to start in-memory MongoDB:', memErr.message);
                process.exit(1);
            }
        } else {
            process.exit(1);
        }
    }
};

module.exports = connectDB;

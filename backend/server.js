require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const app = express();

// Middleware
app.use(express.json());
app.use(cors({
    origin: '*', // Allow all origins for debugging
    credentials: false // Must be false if origin is '*'
}));
app.use(helmet());
app.use(morgan('dev'));
app.use('/uploads', express.static('uploads'));

// Database Connection
const connectDB = require('./config/db');
const seedDB = require('./seed');

connectDB().then((isMemoryDB) => {
    // Only seed if explicitly requested in environment OR if we are using the in-memory fallback database
    if (process.env.SEED_DB === 'true' || isMemoryDB) {
        seedDB();
    }
});

// Routes
app.get('/', (req, res) => {
    res.send('API is running...');
});

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/customers', require('./routes/customerRoutes'));
app.use('/api/leads', require('./routes/leadRoutes'));
app.use('/api/deals', require('./routes/dealRoutes'));
app.use('/api/activities', require('./routes/activityRoutes'));
app.use('/api/attendance', require('./routes/attendanceRoutes'));
app.use('/api/meetings', require('./routes/meetingRoutes'));

const PORT = process.env.PORT || 5000;

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

module.exports = app;

process.on('unhandledRejection', (err) => {
    console.error('Unhandled Rejection:', err);
});

process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
});

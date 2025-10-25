const mongoose = require('mongoose');

// Connect to MongoDB database
mongoose.connect(process.env.DATABASE_URL);

const dbConnection = mongoose.connection;

// Database connection event handlers
dbConnection.on('connected', () => {
    console.log('✅ MongoDB connected successfully!');
});

dbConnection.on('error', (err) => {
    console.error('❌ MongoDB connection error:', err);
});

dbConnection.on('disconnected', () => {
    console.log('⚠️  MongoDB disconnected');
});

module.exports = dbConnection;
const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Initialize database connection
const dbConfig = require('./config/dbConfig');

// Create Express application
const app = express();

// Import route handlers
const userRoutes = require('./routes/userRoutes');
const movieRoute = require('./routes/movieRoutes');
const theatreRoute = require('./routes/theatreRoute');
const showRoute = require('./routes/showRoute');
const bookingRoute = require('./routes/bookingRoute');

// Middleware configuration
app.use(cors());
app.use(express.json());

// API route setup
app.use('/api/users', userRoutes);
app.use('/api/movies', movieRoute);
app.use('/api/theatres', theatreRoute);
app.use('/api/shows', showRoute);
app.use('/api/bookings', bookingRoute);

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'Server is up and running!' });
});

// Server configuration
const PORT = process.env.PORT || 8081;

// Start the server
app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
    console.log(`📍 API endpoints available at http://localhost:${PORT}/api`);
});





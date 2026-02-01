/**
 * server.js
 * Express.js backend server for Votereum voting platform
 * 
 * API Endpoints:
 * - /api/transactions/* - Main transaction routes
 * - /api/dummy/* - Dummy data routes (separate)
 */

const express = require('express');
const cors = require('cors');

// Import routes
const transactionRoutes = require('./routes/transactions');

// Initialize Express app
const app = express();

// Middleware
app.use(cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
}));
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.path}`);
    next();
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'Votereum API is running',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

// Mount routes
app.use('/api/transactions', transactionRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Endpoint not found',
        path: req.path
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: err.message
    });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log('='.repeat(50));
    console.log('🗳️  Votereum Backend API Server');
    console.log('='.repeat(50));
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📋 API Endpoints:`);
    console.log(`   - GET  /api/health`);
    console.log(`   - GET  /api/transactions`);
    console.log(`   - GET  /api/transactions/candidates`);
    console.log(`   - GET  /api/transactions/votes`);
    console.log('='.repeat(50));
});

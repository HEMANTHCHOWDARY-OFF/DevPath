const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/dev_learning_dashboard';

app.use(cors());
app.use(express.json());

// Routes
app.use('/api', apiRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date()
  });
});

// Connect MongoDB and start server
mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB at:', MONGODB_URI);
    app.listen(PORT, () => {
      console.log(`🚀 Developer Learning Dashboard API running on http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.warn('⚠️ MongoDB connection warning:', err.message);
    console.log('Starting Express server anyway (client can use local storage fallback)...');
    app.listen(PORT, () => {
      console.log(`🚀 API Server running on http://localhost:${PORT} (offline DB mode)`);
    });
  });

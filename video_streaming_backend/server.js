require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initializeTables } = require('./src/models/schema');

// Routes
const authRoutes = require('./src/routes/auth');
const videoRoutes = require('./src/routes/videos');
const playlistRoutes = require('./src/routes/playlists');
const subscriptionRoutes = require('./src/routes/subscriptions');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Initialize database tables
initializeTables().catch((err) => console.error('Database initialization error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/videos', videoRoutes);
app.use('/api/playlists', playlistRoutes);
app.use('/api/subscriptions', subscriptionRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Internal server error', error: err.message });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📺 Video Streaming API ready`);
});

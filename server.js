// backend/server.js
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');

// Load env variables
dotenv.config();

const authRoutes = require('./routes/auth');
const sportRoutes = require('./routes/sport');
const sessionRoutes = require('./routes/session');

const app = express();

// Middleware
app.use(express.json());

// MongoDB Atlas connection
mongoose.connect(process.env.MONGO_URI, {})
  .then(() => console.log("✅ MongoDB Atlas connected"))
  .catch(err => console.error("❌ MongoDB connection error:", err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/sports', sportRoutes);
app.use('/api/sessions', sessionRoutes);

// Serve frontend static files
app.use(express.static(path.join(__dirname, 'public')));

// Welcome page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/welcome.html'));
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});

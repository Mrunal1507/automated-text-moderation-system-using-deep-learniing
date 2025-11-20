const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;


// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
    dbName: "twitter-clone",
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => {
  console.log('✅ Connected to MongoDB - Database: twitter-clone');
}).catch(err => {
  console.error('❌ MongoDB connection error:', err);
});

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Twitter Clone API Server Running with MongoDB' });
});

// Auth routes
app.use('/api/auth', require('./routes/auth'));

// Tweet routes  
app.use('/api/tweets', require('./routes/tweets'));

// AI moderation routes
app.use('/api/moderation', require('./routes/moderation'));

app.listen(PORT, () => {
  console.log(`🚀 Backend server running on port ${PORT}`);
  console.log(`📊 Database: twitter-clone`);
  console.log(`🔗 API: http://localhost:${PORT}/api`);
});
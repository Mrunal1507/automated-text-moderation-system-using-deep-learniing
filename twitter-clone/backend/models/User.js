const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  password: { type: String, required: true },
  violations: [{
    category: String,
    content: String,
    toxicWords: [String],
    timestamp: { type: Date, default: Date.now },
    level: String
  }],
  currentStatus: { type: String, default: 'active' },
  banExpiresAt: Date,
  totalViolations: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
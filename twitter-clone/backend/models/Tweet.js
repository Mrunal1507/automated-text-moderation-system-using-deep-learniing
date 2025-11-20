const mongoose = require('mongoose');

const tweetSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  content: { type: String, required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  moderationResult: {
    category: String,
    confidence: Number,
    toxicWords: [String],
    reason: String
  },
  likes: { type: Number, default: 0 },
  retweets: { type: Number, default: 0 },
  comments: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Tweet', tweetSchema);
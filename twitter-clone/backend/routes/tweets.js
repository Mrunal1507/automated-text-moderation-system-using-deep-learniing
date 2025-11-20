const express = require('express');
const Tweet = require('../models/Tweet');
const User = require('../models/User');
const auth = require('../middleware/auth');
const router = express.Router();

// Get all approved tweets
router.get('/', async (req, res) => {
  try {
    const tweets = await Tweet.find({ status: 'approved' }).sort({ createdAt: -1 });
    res.json(tweets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create new tweet
router.post('/', auth, async (req, res) => {
  try {
    const tweet = new Tweet({
      userId: req.user.email,
      content: req.body.content
    });
    
    await tweet.save();
    res.status(201).json(tweet);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update tweet status after moderation
router.patch('/:id/moderate', async (req, res) => {
  try {
    const { status, moderationResult } = req.body;
    
    const tweet = await Tweet.findByIdAndUpdate(
      req.params.id,
      { status, moderationResult },
      { new: true }
    );
    
    // If rejected, record violation
    if (status === 'rejected' && moderationResult) {
      await User.findOneAndUpdate(
        { email: tweet.userId },
        {
          $push: {
            violations: {
              category: moderationResult.category,
              content: tweet.content,
              toxicWords: moderationResult.toxicWords,
              level: moderationResult.category === 'Hate Speech' ? 'high' : 'medium'
            }
          },
          $inc: { totalViolations: 1 }
        }
      );
    }
    
    res.json(tweet);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
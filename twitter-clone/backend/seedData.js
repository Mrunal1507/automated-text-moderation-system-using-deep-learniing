const mongoose = require('mongoose');
const User = require('./models/User');
const Tweet = require('./models/Tweet');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/twitter-clone');

const seedData = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Tweet.deleteMany({});

    // Create sample users
    const users = await User.create([
      {
        email: 'john@example.com',
        name: 'John Doe',
        password: 'hashedpassword123',
        totalViolations: 2,
        violations: [
          {
            category: 'Toxic Comment',
            content: 'You are such an idiot',
            toxicWords: ['idiot'],
            level: 'medium'
          }
        ]
      },
      {
        email: 'jane@example.com', 
        name: 'Jane Smith',
        password: 'hashedpassword456',
        totalViolations: 0
      }
    ]);

    // Create sample tweets
    const tweets = await Tweet.create([
      {
        userId: 'john@example.com',
        content: 'Hello world! This is my first tweet.',
        status: 'approved',
        likes: 5,
        retweets: 2
      },
      {
        userId: 'jane@example.com',
        content: 'Beautiful sunset today! 🌅',
        status: 'approved',
        likes: 12,
        retweets: 3
      },
      {
        userId: 'john@example.com',
        content: 'You are such an idiot for thinking that',
        status: 'rejected',
        moderationResult: {
          category: 'Toxic Comment',
          confidence: 0.89,
          toxicWords: ['idiot'],
          reason: 'Toxic Comment because of word "idiot"'
        }
      }
    ]);

    console.log('✅ Sample data created:');
    console.log(`📧 Users: ${users.length}`);
    console.log(`🐦 Tweets: ${tweets.length}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
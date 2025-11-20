// Tweet storage utility with AI moderation simulation
import { moderateWithCustomAI } from './aiIntegration';

export const TweetStatus = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected'
};

// AI moderation function - now ready for your custom AI model
export const moderateText = async (text) => {
  try {
    // Use your custom AI model
    const result = await moderateWithCustomAI(text);
    
    return {
      status: result.status === 'approved' ? TweetStatus.APPROVED : TweetStatus.REJECTED,
      reason: result.reason,
      confidence: result.confidence,
      categories: result.categories
    };
  } catch (error) {
    console.error('Moderation failed:', error);
    
    // Fallback to simple rules
    const bannedWords = ['spam', 'hate', 'violence', 'abuse'];
    const isInappropriate = bannedWords.some(word => 
      text.toLowerCase().includes(word)
    );
    
    return {
      status: isInappropriate ? TweetStatus.REJECTED : TweetStatus.APPROVED,
      reason: isInappropriate ? 'Content violates community guidelines' : null
    };
  }
};

// Tweet storage functions
export const saveTweet = (tweet) => {
  const tweets = getTweets();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const newTweet = {
    ...tweet,
    id: Date.now(),
    timestamp: new Date().toISOString(),
    status: TweetStatus.PENDING,
    userId: user.email || 'anonymous'
  };
  tweets.unshift(newTweet);
  localStorage.setItem('tweets', JSON.stringify(tweets));
  return newTweet;
};

export const getTweets = () => {
  const tweets = localStorage.getItem('tweets');
  return tweets ? JSON.parse(tweets) : [];
};

export const updateTweetStatus = (tweetId, status, reason = null) => {
  const tweets = getTweets();
  const tweetIndex = tweets.findIndex(tweet => tweet.id === tweetId);
  if (tweetIndex !== -1) {
    tweets[tweetIndex].status = status;
    if (reason) {
      tweets[tweetIndex].moderationReason = reason;
    }
    localStorage.setItem('tweets', JSON.stringify(tweets));
    
    // Create notification when tweet is approved
    if (status === TweetStatus.APPROVED) {
      createTweetNotification(tweets[tweetIndex]);
    }
  }
};

// Create notification for tweet posting
const createTweetNotification = (tweet) => {
  try {
    const { createNotification, NotificationType } = require('./notificationStorage');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    
    createNotification(
      'tweet_posted',
      'Twitter',
      `Your tweet "${tweet.content.substring(0, 50)}${tweet.content.length > 50 ? '...' : ''}" has been posted successfully!`
    );
  } catch (error) {
    console.log('Notification creation failed:', error);
  }
};

// Get approved tweets for current user only (for profile page)
export const getApprovedTweets = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  return getTweets().filter(tweet => 
    tweet.status === TweetStatus.APPROVED && 
    tweet.userId === (user.email || 'anonymous')
  );
};

export const getPendingTweets = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  return getTweets().filter(tweet => 
    tweet.status === TweetStatus.PENDING && 
    tweet.userId === (user.email || 'anonymous')
  );
};

// Get all approved tweets from all users for home feed
export const getAllApprovedTweets = () => {
  return getTweets().filter(tweet => tweet.status === TweetStatus.APPROVED);
};

// Delete tweet function
export const deleteTweet = (tweetId) => {
  const tweets = getTweets();
  const tweetToDelete = tweets.find(tweet => tweet.id === tweetId);
  const filteredTweets = tweets.filter(tweet => tweet.id !== tweetId);
  localStorage.setItem('tweets', JSON.stringify(filteredTweets));
  
  // Create delete notification
  if (tweetToDelete) {
    try {
      const { createNotification } = require('./notificationStorage');
      createNotification(
        'tweet_deleted',
        'Twitter',
        `You deleted your tweet: "${tweetToDelete.content.substring(0, 50)}${tweetToDelete.content.length > 50 ? '...' : ''}"`
      );
    } catch (error) {
      console.log('Delete notification failed:', error);
    }
  }
  
  return true;
};
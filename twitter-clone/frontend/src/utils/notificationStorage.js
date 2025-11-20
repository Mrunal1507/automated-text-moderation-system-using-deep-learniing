// Notification storage utility
export const NotificationType = {
  LIKE: 'like',
  RETWEET: 'retweet', 
  FOLLOW: 'follow',
  COMMENT: 'comment',
  TWEET_POSTED: 'tweet_posted',
  TWEET_DELETED: 'tweet_deleted'
};

export const createNotification = (type, fromUser, tweetContent = null) => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const notification = {
    id: Date.now(),
    type,
    fromUser,
    tweetContent,
    timestamp: new Date().toISOString(),
    read: false,
    userId: user.email || 'anonymous'
  };
  
  const notifications = getNotifications();
  notifications.unshift(notification);
  localStorage.setItem('notifications', JSON.stringify(notifications));
  return notification;
};

export const getNotifications = () => {
  const notifications = localStorage.getItem('notifications');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const allNotifications = notifications ? JSON.parse(notifications) : [];
  
  // Return only notifications for current user
  return allNotifications.filter(notification => 
    notification.userId === (user.email || 'anonymous')
  );
};

export const markAsRead = (notificationId) => {
  const notifications = getNotifications();
  const notification = notifications.find(n => n.id === notificationId);
  if (notification) {
    notification.read = true;
    localStorage.setItem('notifications', JSON.stringify(notifications));
  }
};

// Generate welcome notification for new users
export const generateWelcomeNotification = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const existing = getNotifications();
  
  if (existing.length === 0 && user.name) {
    createNotification(
      'welcome',
      'Twitter',
      `Welcome to Twitter, ${user.name}! Start by posting your first tweet.`
    );
  }
};
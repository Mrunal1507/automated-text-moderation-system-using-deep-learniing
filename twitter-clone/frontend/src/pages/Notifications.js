import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  List, 
  ListItem, 
  ListItemAvatar, 
  ListItemText, 
  Avatar,
  Chip
} from '@mui/material';
import Sidebar from '../components/Sidebar/Sidebar';
import PopularPeople from '../components/Sidebar/PopularPeople';
import { getNotifications, generateWelcomeNotification, NotificationType } from '../utils/notificationStorage';

const Notifications = ({ onLogout }) => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    generateWelcomeNotification();
    setNotifications(getNotifications());
  }, []);

  const getActionText = (notification) => {
    switch (notification.type) {
      case NotificationType.LIKE:
        return 'liked your tweet';
      case NotificationType.FOLLOW:
        return 'started following you';
      case NotificationType.RETWEET:
        return 'retweeted your post';
      case NotificationType.COMMENT:
        return 'commented on your tweet';
      case 'tweet_posted':
        return 'posted successfully';
      case 'tweet_deleted':
        return 'says';
      case 'welcome':
        return 'says';
      default:
        return 'sent you a notification';
    }
  };

  const getTimeAgo = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInHours = Math.floor((now - time) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return `${Math.floor(diffInHours / 24)}d ago`;
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
      <Sidebar onLogout={onLogout} onPost={() => {}} />
      
      <Box sx={{ flex: 1, display: 'flex' }}>
        <Box sx={{ flex: 1, maxWidth: 600, borderRight: '1px solid #e1e8ed' }}>
          <Paper sx={{ p: 2, mb: 0, borderRadius: 0 }}>
            <Typography variant="h5" fontWeight="bold">
              Notifications
            </Typography>
          </Paper>
          
          <List>
            {notifications.map((notification) => (
              <ListItem key={notification.id} sx={{ borderBottom: '1px solid #e1e8ed' }}>
                <ListItemAvatar>
                  <Avatar src="/api/placeholder/40/40" />
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Typography variant="body1">
                      <strong>{notification.fromUser}</strong> {getActionText(notification)}
                    </Typography>
                  }
                  secondary={
                    <Box>
                      {notification.tweetContent && (
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                          "{notification.tweetContent}"
                        </Typography>
                      )}
                      <Typography variant="caption" color="text.secondary">
                        {getTimeAgo(notification.timestamp)}
                      </Typography>
                    </Box>
                  }
                />
                <Box sx={{ ml: 1 }}>
                  <Chip 
                    label={notification.type} 
                    size="small" 
                    color="primary" 
                    variant="outlined" 
                  />
                </Box>
              </ListItem>
            ))}
          </List>
          
          {notifications.length === 0 && (
            <Paper sx={{ p: 3, m: 2, textAlign: 'center' }}>
              <Typography variant="body1" color="text.secondary">
                No notifications yet
              </Typography>
            </Paper>
          )}
        </Box>
        
        <Box sx={{ width: 350, p: 2 }}>
          <PopularPeople />
        </Box>
      </Box>
    </Box>
  );
};

export default Notifications;
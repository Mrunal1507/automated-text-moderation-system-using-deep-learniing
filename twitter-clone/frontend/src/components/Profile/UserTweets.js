import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardActions,
  Avatar,
  Typography,
  IconButton,
  Chip,
  Menu,
  MenuItem
} from '@mui/material';
import {
  FavoriteBorder as LikeIcon,
  ChatBubbleOutline as CommentIcon,
  Repeat as RetweetIcon,
  Share as ShareIcon,
  MoreVert as MoreIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';
import { getTweets, TweetStatus, deleteTweet } from '../../utils/tweetStorage';

const UserTweets = () => {
  const [userTweets, setUserTweets] = useState([]);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [selectedTweet, setSelectedTweet] = useState(null);
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

  const loadUserTweets = () => {
    const allTweets = getTweets();
    const myTweets = allTweets.filter(tweet => 
      tweet.userId === (currentUser.email || 'anonymous')
    );
    setUserTweets(myTweets);
  };
  
  useEffect(() => {
    loadUserTweets();
  }, [currentUser.email]);
  
  const handleDeleteTweet = () => {
    if (selectedTweet) {
      deleteTweet(selectedTweet.id);
      loadUserTweets();
    }
    setMenuAnchor(null);
    setSelectedTweet(null);
  };

  if (userTweets.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        No tweets yet. Start sharing your thoughts!
      </Typography>
    );
  }

  // Sentiment detection function
  const getSentiment = (content) => {
    const positiveWords = ['amazing', 'beautiful', 'wonderful', 'great', 'awesome', 'fantastic', 'love', 'happy', 'excited', 'peaceful', 'excellent', 'perfect', 'celebration', 'congratulations', '🚀', '🌅', '❤️', '😊', '🎉', '🌈', '✨', '👏'];
    const sadWords = ['sad', 'depressed', 'crying', 'heartbroken', 'disappointed', 'lonely', 'hurt', 'pain', 'grief', 'sorrow', 'devastated', 'struggling', 'difficult', '😢', '😭', '😔', '💔', '😟'];
    
    const contentLower = content.toLowerCase();
    const isPositive = positiveWords.some(word => contentLower.includes(word.toLowerCase()));
    const isSad = sadWords.some(word => contentLower.includes(word.toLowerCase()));
    
    if (isPositive) return 'positive';
    if (isSad) return 'sad';
    return 'neutral';
  };
  
  const getCardStyle = (content) => {
    const sentiment = getSentiment(content);
    
    switch (sentiment) {
      case 'positive':
        return {
          mb: 2,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: '#ffffff'
        };
      case 'sad':
        return {
          mb: 2,
          background: 'linear-gradient(135deg, #4a4a4a 0%, #2c2c2c 100%)',
          color: '#e0e0e0',
          border: '1px solid #666'
        };
      default:
        return { mb: 2, background: '#ffffff', color: 'inherit' };
    }
  };

  return (
    <Box>
      {userTweets.map((tweet) => (
        <Card key={tweet.id} sx={getCardStyle(tweet.content)}>
          <CardContent>
            <Box display="flex" gap={2}>
              <Avatar src={tweet.user.avatar} />
              <Box flex={1}>
                <Box display="flex" alignItems="center" gap={1} mb={1}>
                  <Typography variant="subtitle1" fontWeight="bold">
                    {tweet.user.name || currentUser.name || currentUser.email?.split('@')[0] || 'You'}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.7 }}>
                    {tweet.user.username}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.7 }}>
                    · {new Date(tweet.timestamp).toLocaleDateString()}
                  </Typography>
                  <Chip 
                    label={tweet.status} 
                    size="small" 
                    color={tweet.status === TweetStatus.APPROVED ? 'success' : 'warning'}
                  />
                  <Box ml="auto">
                    <IconButton 
                      size="small"
                      onClick={(e) => {
                        setMenuAnchor(e.currentTarget);
                        setSelectedTweet(tweet);
                      }}
                    >
                      <MoreIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
                <Typography variant="body1">
                  {tweet.content}
                </Typography>
              </Box>
            </Box>
          </CardContent>
          <CardActions sx={{ px: 2, pb: 2 }}>
            <Box display="flex" justifyContent="space-between" width="100%">
              <Box display="flex" alignItems="center">
                <IconButton size="small">
                  <CommentIcon fontSize="small" />
                </IconButton>
                <Typography variant="caption" sx={{ opacity: 0.7 }}>
                  {tweet.comments || 0}
                </Typography>
              </Box>
              <Box display="flex" alignItems="center">
                <IconButton size="small">
                  <RetweetIcon fontSize="small" />
                </IconButton>
                <Typography variant="caption" sx={{ opacity: 0.7 }}>
                  {tweet.retweets || 0}
                </Typography>
              </Box>
              <Box display="flex" alignItems="center">
                <IconButton size="small">
                  <LikeIcon fontSize="small" />
                </IconButton>
                <Typography variant="caption" sx={{ opacity: 0.7 }}>
                  {tweet.likes || 0}
                </Typography>
              </Box>
              <IconButton size="small">
                <ShareIcon fontSize="small" />
              </IconButton>
            </Box>
          </CardActions>
        </Card>
      ))}
      
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
      >
        <MenuItem onClick={handleDeleteTweet}>
          <DeleteIcon sx={{ mr: 1 }} />
          Delete Tweet
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default UserTweets;
import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  TextField,
  Button,
  Avatar,
  Typography,
  Card,
  CardContent,
  CardActions,
  IconButton,
  Divider,
  Chip,
  Alert,
  Menu,
  MenuItem
} from '@mui/material';
import {
  FavoriteBorder as LikeIcon,
  ChatBubbleOutline as CommentIcon,
  Repeat as RetweetIcon,
  Share as ShareIcon,
  Image as ImageIcon,
  Schedule as PendingIcon,
  CheckCircle as ApprovedIcon,
  Cancel as RejectedIcon,
  MoreVert as MoreIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';
import { 
  saveTweet, 
  getApprovedTweets, 
  getAllApprovedTweets,
  getPendingTweets, 
  moderateText, 
  updateTweetStatus, 
  deleteTweet,
  TweetStatus 
} from '../../utils/tweetStorage';
import { useExplainableModeration } from '../../utils/explainableModeration';
import ModerationResult from '../Moderation/ModerationResult';
import { saveRejectedPost, getEditablePosts, updateRejectedPost, removeRejectedPost, getTimeRemaining } from '../../utils/rejectedPostStorage';
import RejectionNotification from '../Notifications/RejectionNotification';
import { recordViolation, determineAction, applyAction, isUserBanned } from '../../utils/policyEngine';
import PolicyActionNotification from '../Notifications/PolicyActionNotification';
import { sampleTweets } from '../../utils/sampleData';

const Feed = ({ newTweet, onTweetPosted }) => {
  const [tweetText, setTweetText] = useState('');
  const [tweets, setTweets] = useState([]);
  const [pendingTweets, setPendingTweets] = useState([]);
  const [moderationAlert, setModerationAlert] = useState(null);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [selectedTweet, setSelectedTweet] = useState(null);
  const [celebrationTweets, setCelebrationTweets] = useState(new Set());
  const [currentModerationResult, setCurrentModerationResult] = useState(null);
  const [rejectionDialog, setRejectionDialog] = useState({ open: false, post: null });
  const [editablePosts, setEditablePosts] = useState([]);
  const [policyDialog, setPolicyDialog] = useState({ open: false, action: null, violation: null });
  const { moderateText: explainableModerate } = useExplainableModeration();

  // Get current user for display
  const getCurrentUser = () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return {
      name: user.name || user.email?.split('@')[0] || 'Anonymous User',
      username: user.email ? `@${user.email.split('@')[0]}` : '@user',
      avatar: '/api/placeholder/40/40'
    };
  };

  useEffect(() => {
    loadTweets();
    loadEditablePosts();
  }, []);

  useEffect(() => {
    if (newTweet) {
      handleNewTweet(newTweet);
    }
  }, [newTweet]);

  const loadTweets = () => {
    // For home feed, show all users' tweets + sample tweets for interaction
    const allApprovedTweets = getAllApprovedTweets();
    const pending = getPendingTweets();
    
    setTweets([...allApprovedTweets, ...sampleTweets]);
    setPendingTweets(pending);
  };

  const loadEditablePosts = () => {
    const editable = getEditablePosts();
    setEditablePosts(editable);
  };

  const handleNewTweet = async (content) => {
    const currentUser = getCurrentUser();
    const userId = JSON.parse(localStorage.getItem('user') || '{}').email || 'anonymous';
    
    // Check if user is banned
    const banStatus = isUserBanned(userId);
    if (banStatus.banned) {
      setModerationAlert({ 
        type: 'error', 
        message: banStatus.type === 'permanent' 
          ? 'Your account is permanently suspended.' 
          : `Your account is suspended for ${banStatus.timeLeft}.`
      });
      setTimeout(() => setModerationAlert(null), 5000);
      return;
    }

    const tweet = {
      user: currentUser,
      content,
      likes: 0,
      retweets: 0,
      comments: 0
    };

    // Save tweet as pending
    const savedTweet = saveTweet(tweet);
    setPendingTweets(prev => [savedTweet, ...prev]);
    
    setModerationAlert({ type: 'info', message: 'Your tweet is being reviewed by AI moderation...' });
    
    // Use RoBERTa AI + explainable moderation
    try {
      // First check with your RoBERTa model
      const { moderateWithCustomAI } = await import('../../utils/aiIntegration');
      const aiResult = await moderateWithCustomAI(content);
      
      // Then add explainable analysis
      const explainableResult = explainableModerate(content);
      
      // Combine results - AI model takes priority
      const finalStatus = aiResult.status === 'approved' ? TweetStatus.APPROVED : TweetStatus.REJECTED;
      const explanation = `AI Model: ${aiResult.reason} (${(aiResult.confidence * 100).toFixed(1)}% confidence)`;
      
      updateTweetStatus(savedTweet.id, finalStatus, explanation);
      
      if (finalStatus === TweetStatus.APPROVED) {
        setModerationAlert({ type: 'success', message: 'Your tweet has been approved by AI and posted!' });
        loadTweets();
      } else {
        // Use the reason directly from AI result which now includes specific words
        const toxicWords = aiResult.toxic_words || [];
        const flaggedWords = toxicWords.length > 0 ? toxicWords : explainableResult.flaggedWords.map(fw => fw.word);
        
        // Record violation and determine policy action
        const userId = JSON.parse(localStorage.getItem('user') || '{}').email || 'anonymous';
        const violation = recordViolation(userId, aiResult.category, content, toxicWords);
        const policyAction = determineAction(userId, violation);
        
        // Apply the policy action
        applyAction(userId, policyAction);
        
        const rejectedPost = saveRejectedPost(content, aiResult.reason, flaggedWords);
        
        // Show policy action notification first, then rejection dialog
        setPolicyDialog({ open: true, action: policyAction, violation });
        
        setPendingTweets(prev => prev.filter(t => t.id !== savedTweet.id));
        loadEditablePosts();
      }
    } catch (error) {
      console.error('AI Moderation failed, using fallback:', error);
      // Fallback to explainable moderation
      const moderationResult = explainableModerate(content);
      const status = moderationResult.status === 'approved' ? TweetStatus.APPROVED : TweetStatus.REJECTED;
      
      if (status === TweetStatus.REJECTED) {
        const flaggedWords = moderationResult.flaggedWords.map(fw => fw.word);
        const rejectedPost = saveRejectedPost(content, moderationResult.explanation, flaggedWords);
        setRejectionDialog({ open: true, post: rejectedPost });
        setPendingTweets(prev => prev.filter(t => t.id !== savedTweet.id));
        loadEditablePosts();
      }
      
      updateTweetStatus(savedTweet.id, status, moderationResult.explanation);
      setModerationAlert({ type: 'warning', message: 'Using backup moderation system.' });
    }
    
    // Clear alert after 5 seconds
    setTimeout(() => setModerationAlert(null), 5000);
    
    if (onTweetPosted) onTweetPosted();
  };
  
  const handleDeleteTweet = () => {
    if (selectedTweet) {
      deleteTweet(selectedTweet.id);
      loadTweets();
      setModerationAlert({ type: 'info', message: 'Tweet deleted successfully!' });
      setTimeout(() => setModerationAlert(null), 3000);
    }
    setMenuAnchor(null);
    setSelectedTweet(null);
  };

  const handleTweet = () => {
    if (tweetText.trim()) {
      handleNewTweet(tweetText);
      setTweetText('');
      setCurrentModerationResult(null);
    }
  };

  const handleResubmit = async (postId, newContent) => {
    try {
      // If newContent is null, delete the post
      if (newContent === null) {
        removeRejectedPost(postId);
        setModerationAlert({ type: 'info', message: 'Rejected post deleted successfully.' });
        loadEditablePosts();
        setTimeout(() => setModerationAlert(null), 3000);
        return;
      }
      
      // Re-moderate the edited content
      const { moderateWithCustomAI } = await import('../../utils/aiIntegration');
      const aiResult = await moderateWithCustomAI(newContent);
      
      if (aiResult.status === 'approved') {
        // Post the edited content
        handleNewTweet(newContent);
        removeRejectedPost(postId);
        setModerationAlert({ type: 'success', message: 'Your edited post has been approved!' });
        loadEditablePosts();
      } else {
        // Still rejected, update the post
        updateRejectedPost(postId, newContent);
        setModerationAlert({ type: 'error', message: 'Post still contains problematic content. Please revise further.' });
      }
    } catch (error) {
      setModerationAlert({ type: 'error', message: 'Failed to resubmit post. Please try again.' });
    }
  };

  // Real-time moderation for inline composer
  const handleTextChange = (e) => {
    const text = e.target.value;
    setTweetText(text);
    
    if (text.trim()) {
      const result = explainableModerate(text);
      setCurrentModerationResult(result);
    } else {
      setCurrentModerationResult(null);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case TweetStatus.PENDING:
        return <PendingIcon sx={{ fontSize: 16, color: 'orange' }} />;
      case TweetStatus.APPROVED:
        return <ApprovedIcon sx={{ fontSize: 16, color: 'green' }} />;
      case TweetStatus.REJECTED:
        return <RejectedIcon sx={{ fontSize: 16, color: 'red' }} />;
      default:
        return null;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case TweetStatus.PENDING:
        return 'warning';
      case TweetStatus.APPROVED:
        return 'success';
      case TweetStatus.REJECTED:
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <Box sx={{ maxWidth: 600, mx: 'auto' }}>
      {moderationAlert && (
        <Alert 
          severity={moderationAlert.type} 
          sx={{ mb: 2 }}
          onClose={() => setModerationAlert(null)}
        >
          {moderationAlert.message}
        </Alert>
      )}
      
      {/* Rejected Posts Notification */}
      {editablePosts.length > 0 && (
        <Paper sx={{ p: 2, mb: 2, backgroundColor: '#ffebee', border: '1px solid #f44336' }}>
          <Typography variant="h6" gutterBottom color="error">
            Rejected Posts ({editablePosts.length})
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={2}>
            You have posts that were rejected and can be edited within 1 hour.
          </Typography>
          {editablePosts.map((post) => {
            const timeLeft = getTimeRemaining(post.expiresAt);
            return (
              <Box key={post.id} sx={{ mb: 1, p: 1, border: '1px solid #f44336', borderRadius: 1 }}>
                <Typography variant="body2" noWrap>
                  "{post.content.substring(0, 50)}..."
                </Typography>
                <Box display="flex" justifyContent="space-between" alignItems="center" mt={1}>
                  <Typography variant="caption" color="error">
                    🚫 {post.reason}
                  </Typography>
                  <Box display="flex" gap={1} alignItems="center">
                    {timeLeft && (
                      <Typography variant="caption" color="text.secondary">
                        {timeLeft} left
                      </Typography>
                    )}
                    <Button 
                      size="small" 
                      variant="outlined" 
                      color="error"
                      onClick={() => setRejectionDialog({ open: true, post })}
                    >
                      Edit
                    </Button>
                    <Button 
                      size="small" 
                      variant="text" 
                      color="error"
                      onClick={() => {
                        removeRejectedPost(post.id);
                        loadEditablePosts();
                        setModerationAlert({ type: 'info', message: 'Rejected post deleted.' });
                        setTimeout(() => setModerationAlert(null), 3000);
                      }}
                    >
                      Delete
                    </Button>
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Paper>
      )}

      {/* Pending Tweets Section */}
      {pendingTweets.length > 0 && (
        <Paper sx={{ p: 2, mb: 2, backgroundColor: '#fff3cd' }}>
          <Typography variant="h6" gutterBottom>
            Pending Moderation ({pendingTweets.length})
          </Typography>
          {pendingTweets.map((tweet) => (
            <Box key={tweet.id} sx={{ mb: 1, p: 1, border: '1px solid #ffc107', borderRadius: 1 }}>
              <Typography variant="body2">
                {tweet.content}
              </Typography>
              <Box display="flex" alignItems="center" gap={1} mt={1}>
                {getStatusIcon(tweet.status)}
                <Chip 
                  label={tweet.status} 
                  size="small" 
                  color={getStatusColor(tweet.status)}
                />
              </Box>
            </Box>
          ))}
        </Paper>
      )}

      {/* Tweet Composer */}
      <Paper sx={{ p: 3, mb: 2 }}>
        <Box display="flex" gap={2}>
          <Avatar src={getCurrentUser().avatar} />
          <Box flex={1}>
            <TextField
              fullWidth
              multiline
              rows={3}
              placeholder="What's happening?"
              variant="outlined"
              value={tweetText}
              onChange={handleTextChange}
              error={currentModerationResult?.status === 'rejected'}
              helperText={currentModerationResult?.status === 'rejected' ? 'Content flagged by moderation' : ''}
              sx={{ mb: 2 }}
            />
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <IconButton color="primary">
                <ImageIcon />
              </IconButton>
              <Button
                variant="contained"
                onClick={handleTweet}
                disabled={!tweetText.trim() || currentModerationResult?.status === 'rejected'}
                sx={{ borderRadius: 3, px: 3 }}
              >
                {currentModerationResult?.status === 'rejected' ? 'Cannot Post' : 'Tweet'}
              </Button>
            </Box>
          </Box>
        </Box>
        

      </Paper>

      {/* Approved Tweet Feed */}
      {tweets.map((tweet) => {
        // Determine card background and effects based on content sentiment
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
        
        const getCardStyle = (content, tweetId) => {
          const sentiment = getSentiment(content);
          const isCelebrating = celebrationTweets.has(tweetId);
          
          switch (sentiment) {
            case 'positive':
              return {
                mb: 2,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: '#ffffff',
                position: 'relative',
                overflow: 'hidden',
                '&::before': isCelebrating ? {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: `
                    radial-gradient(circle at 20% 80%, #ffd700 2px, transparent 2px),
                    radial-gradient(circle at 80% 20%, #ff69b4 2px, transparent 2px),
                    radial-gradient(circle at 40% 40%, #00ff00 2px, transparent 2px),
                    radial-gradient(circle at 60% 80%, #ff4500 2px, transparent 2px),
                    radial-gradient(circle at 90% 60%, #9370db 2px, transparent 2px)
                  `,
                  backgroundSize: '50px 50px',
                  animation: 'confetti 3s ease-out',
                  pointerEvents: 'none',
                  zIndex: 1
                } : {}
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
        
        const cardStyle = getCardStyle(tweet.content, tweet.id);
        const sentiment = getSentiment(tweet.content);
        const currentUser = getCurrentUser();
        const isMyTweet = tweet.userId === (JSON.parse(localStorage.getItem('user') || '{}').email || 'anonymous');
        
        // Trigger celebration animation for positive tweets
        if (sentiment === 'positive' && !celebrationTweets.has(tweet.id)) {
          setTimeout(() => {
            setCelebrationTweets(prev => new Set([...prev, tweet.id]));
            setTimeout(() => {
              setCelebrationTweets(prev => {
                const newSet = new Set(prev);
                newSet.delete(tweet.id);
                return newSet;
              });
            }, 3000);
          }, 100);
        }
        
        return (
        <Card key={tweet.id} sx={cardStyle}>
          <CardContent>
            <Box display="flex" gap={2}>
              <Avatar src={tweet.user.avatar} />
              <Box flex={1}>
                <Box display="flex" alignItems="center" gap={1} mb={1}>
                  <Typography variant="subtitle1" fontWeight="bold">
                    {tweet.user.name}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.7 }}>
                    {tweet.user.username}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.7 }}>
                    · {typeof tweet.timestamp === 'string' ? new Date(tweet.timestamp).toLocaleTimeString() : tweet.timestamp}
                  </Typography>
                  {tweet.status && (
                    <Box display="flex" alignItems="center" ml={1}>
                      {getStatusIcon(tweet.status)}
                    </Box>
                  )}
                  {isMyTweet && (
                    <Box ml="auto">
                      <IconButton 
                        size="small" 
                        onClick={(e) => {
                          setMenuAnchor(e.currentTarget);
                          setSelectedTweet(tweet);
                        }}
                        sx={{ color: 'inherit', opacity: 0.7 }}
                      >
                        <MoreIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  )}
                </Box>
                <Typography variant="body1" mb={2}>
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
                <Typography variant="caption" color="text.secondary">
                  {tweet.comments}
                </Typography>
              </Box>
              <Box display="flex" alignItems="center">
                <IconButton size="small">
                  <RetweetIcon fontSize="small" />
                </IconButton>
                <Typography variant="caption" color="text.secondary">
                  {tweet.retweets}
                </Typography>
              </Box>
              <Box display="flex" alignItems="center">
                <IconButton size="small">
                  <LikeIcon fontSize="small" />
                </IconButton>
                <Typography variant="caption" color="text.secondary">
                  {tweet.likes}
                </Typography>
              </Box>
              <IconButton size="small">
                <ShareIcon fontSize="small" />
              </IconButton>
            </Box>
          </CardActions>
        </Card>
        );
      })}
      
      {/* Delete Menu */}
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

      {/* Policy Action Notification Dialog */}
      <PolicyActionNotification
        open={policyDialog.open}
        onClose={() => {
          setPolicyDialog({ open: false, action: null, violation: null });
          // Show rejection dialog after policy notification
          if (rejectionDialog.post) {
            setRejectionDialog({ open: true, post: rejectionDialog.post });
          }
        }}
        action={policyDialog.action}
        violation={policyDialog.violation}
      />

      {/* Rejection Notification Dialog */}
      <RejectionNotification
        open={rejectionDialog.open}
        onClose={() => setRejectionDialog({ open: false, post: null })}
        rejectedPost={rejectionDialog.post}
        onResubmit={handleResubmit}
        timeRemaining={rejectionDialog.post ? getTimeRemaining(rejectionDialog.post.expiresAt) : null}
      />
    </Box>
  );
};

export default Feed;
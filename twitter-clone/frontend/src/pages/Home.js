import React, { useState } from 'react';
import { Box, Grid, Typography, Paper } from '@mui/material';
import Sidebar from '../components/Sidebar/Sidebar';
import Feed from '../components/Feed/Feed';
import PopularPeople from '../components/Sidebar/PopularPeople';

const Home = ({ onLogout }) => {
  const [newTweet, setNewTweet] = useState(null);

  const handlePost = (content) => {
    setNewTweet(content);
  };

  const handleTweetPosted = () => {
    setNewTweet(null);
  };
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
      {/* Left Sidebar */}
      <Sidebar onLogout={onLogout} onPost={handlePost} />
      
      {/* Main Content */}
      <Box sx={{ flex: 1, display: 'flex' }}>
        <Box sx={{ flex: 1, maxWidth: 600, borderRight: '1px solid #e1e8ed' }}>
          <Paper sx={{ p: 2, mb: 0, borderRadius: 0 }}>
            <Typography variant="h5" fontWeight="bold">
              Home
            </Typography>
          </Paper>
          <Feed newTweet={newTweet} onTweetPosted={handleTweetPosted} />
        </Box>
        
        {/* Right Sidebar */}
        <Box sx={{ width: 350, p: 2 }}>
          <PopularPeople />
          
          {/* Trending Section */}
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" fontWeight="bold" mb={2}>
              What's happening
            </Typography>
            <Box mb={2}>
              <Typography variant="caption" color="text.secondary">
                Trending in Technology
              </Typography>
              <Typography variant="subtitle2" fontWeight="bold">
                #ReactJS
              </Typography>
              <Typography variant="caption" color="text.secondary">
                25.4K Tweets
              </Typography>
            </Box>
            <Box mb={2}>
              <Typography variant="caption" color="text.secondary">
                Trending in AI
              </Typography>
              <Typography variant="subtitle2" fontWeight="bold">
                #MachineLearning
              </Typography>
              <Typography variant="caption" color="text.secondary">
                18.2K Tweets
              </Typography>
            </Box>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
};

export default Home;
import React from 'react';
import { Box, Typography, Paper, Avatar, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar/Sidebar';
import PopularPeople from '../components/Sidebar/PopularPeople';
import UserTweets from '../components/Profile/UserTweets';
import UserViolationHistory from '../components/Profile/UserViolationHistory';

const Profile = ({ onLogout }) => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const navigate = useNavigate();
  
  const handleEditProfile = () => {
    navigate('/edit-profile');
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
      <Sidebar onLogout={onLogout} onPost={() => {}} />
      
      <Box sx={{ flex: 1, display: 'flex' }}>
        <Box sx={{ flex: 1, maxWidth: 600, borderRight: '1px solid #e1e8ed' }}>
          <Paper sx={{ p: 2, mb: 0, borderRadius: 0 }}>
            <Typography variant="h5" fontWeight="bold">
              Profile
            </Typography>
          </Paper>
          
          <Paper sx={{ p: 3, m: 2 }}>
            <Box display="flex" alignItems="center" mb={3}>
              <Avatar sx={{ width: 80, height: 80, mr: 3 }} />
              <Box>
                <Typography variant="h5" fontWeight="bold">
                  {user.name || user.email?.split('@')[0] || 'User Name'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {user.email || 'user@email.com'}
                </Typography>
                <Typography variant="body2" color="text.secondary" mt={1}>
                  Joined March 2024
                </Typography>
              </Box>
            </Box>
            
            <Box display="flex" gap={3} mb={3}>
              <Box>
                <Typography variant="h6" fontWeight="bold">
                  120
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Following
                </Typography>
              </Box>
              <Box>
                <Typography variant="h6" fontWeight="bold">
                  1.2K
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Followers
                </Typography>
              </Box>
            </Box>
            
            <Button 
              variant="outlined" 
              sx={{ borderRadius: 3 }}
              onClick={handleEditProfile}
            >
              Edit Profile
            </Button>
          </Paper>
          
          <UserViolationHistory userId={user.email || 'anonymous'} />
          
          <Paper sx={{ p: 2, m: 2 }}>
            <Typography variant="h6" mb={2}>
              Your Tweets
            </Typography>
            <UserTweets />
          </Paper>
        </Box>
        
        <Box sx={{ width: 350, p: 2 }}>
          <PopularPeople />
        </Box>
      </Box>
    </Box>
  );
};

export default Profile;
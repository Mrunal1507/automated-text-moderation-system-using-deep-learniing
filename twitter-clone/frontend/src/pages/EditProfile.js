import React, { useState } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  TextField, 
  Button, 
  Avatar,
  Alert
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar/Sidebar';

const EditProfile = ({ onLogout }) => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  
  const [formData, setFormData] = useState({
    name: user.name || '',
    email: user.email || '',
    bio: user.bio || ''
  });
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = () => {
    const updatedUser = { ...user, ...formData };
    localStorage.setItem('user', JSON.stringify(updatedUser));
    setSuccess(true);
    setTimeout(() => {
      navigate('/profile');
    }, 1500);
  };

  const handleCancel = () => {
    navigate('/profile');
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
      <Sidebar onLogout={onLogout} onPost={() => {}} />
      
      <Box sx={{ flex: 1, maxWidth: 600, borderRight: '1px solid #e1e8ed' }}>
        <Paper sx={{ p: 2, mb: 0, borderRadius: 0 }}>
          <Typography variant="h5" fontWeight="bold">
            Edit Profile
          </Typography>
        </Paper>
        
        <Paper sx={{ p: 3, m: 2 }}>
          {success && (
            <Alert severity="success" sx={{ mb: 2 }}>
              Profile updated successfully! Redirecting...
            </Alert>
          )}
          
          <Box display="flex" alignItems="center" mb={3}>
            <Avatar sx={{ width: 80, height: 80, mr: 3 }} />
            <Button variant="outlined" size="small">
              Change Photo
            </Button>
          </Box>
          
          <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              fullWidth
              label="Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              variant="outlined"
            />
            
            <TextField
              fullWidth
              label="Email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              variant="outlined"
              disabled
              helperText="Email cannot be changed"
            />
            
            <TextField
              fullWidth
              label="Bio"
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              variant="outlined"
              multiline
              rows={3}
              placeholder="Tell us about yourself..."
            />
            
            <Box display="flex" gap={2} mt={2}>
              <Button 
                variant="contained" 
                onClick={handleSave}
                sx={{ borderRadius: 3 }}
              >
                Save Changes
              </Button>
              <Button 
                variant="outlined" 
                onClick={handleCancel}
                sx={{ borderRadius: 3 }}
              >
                Cancel
              </Button>
            </Box>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
};

export default EditProfile;
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Button,
  Menu,
  MenuItem,
  Avatar,
  Typography,
  Divider
} from '@mui/material';
import {
  Twitter as TwitterIcon,
  Home as HomeIcon,
  Notifications as NotificationsIcon,
  Person as PersonIcon,
  Create as CreateIcon,
  MoreHoriz as MoreIcon,
  Logout as LogoutIcon
} from '@mui/icons-material';
import PostDialog from '../Feed/PostDialog';

const Sidebar = ({ onLogout, onPost }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [anchorEl, setAnchorEl] = useState(null);
  const [postDialogOpen, setPostDialogOpen] = useState(false);

  const menuItems = [
    { text: 'Home', icon: <HomeIcon />, path: '/home' },
    { text: 'Notifications', icon: <NotificationsIcon />, path: '/notifications' },
    { text: 'Profile', icon: <PersonIcon />, path: '/profile' },
  ];

  const handleNavigation = (path) => {
    navigate(path);
  };

  const handleMoreClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMoreClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleMoreClose();
    onLogout();
  };

  const handlePostClick = () => {
    setPostDialogOpen(true);
  };

  const handlePostClose = () => {
    setPostDialogOpen(false);
  };

  return (
    <Box sx={{ width: 280, p: 2, height: '100vh', borderRight: '1px solid #e1e8ed' }}>
      <Box sx={{ mb: 3 }}>
        <TwitterIcon sx={{ fontSize: 32, color: 'primary.main' }} />
      </Box>

      <List>
        {menuItems.map((item) => (
          <ListItem key={item.text} disablePadding sx={{ mb: 1 }}>
            <ListItemButton
              onClick={() => handleNavigation(item.path)}
              selected={location.pathname === item.path}
              sx={{
                borderRadius: 2,
                '&.Mui-selected': {
                  backgroundColor: 'rgba(29, 161, 242, 0.1)',
                  '&:hover': {
                    backgroundColor: 'rgba(29, 161, 242, 0.15)',
                  },
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 40 }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText 
                primary={item.text} 
                primaryTypographyProps={{ fontSize: 20, fontWeight: 500 }}
              />
            </ListItemButton>
          </ListItem>
        ))}

        <ListItem disablePadding sx={{ mb: 1 }}>
          <ListItemButton
            onClick={handleMoreClick}
            sx={{ borderRadius: 2 }}
          >
            <ListItemIcon sx={{ minWidth: 40 }}>
              <MoreIcon />
            </ListItemIcon>
            <ListItemText 
              primary="More" 
              primaryTypographyProps={{ fontSize: 20, fontWeight: 500 }}
            />
          </ListItemButton>
        </ListItem>
      </List>

      <Button
        variant="contained"
        fullWidth
        startIcon={<CreateIcon />}
        onClick={handlePostClick}
        sx={{ 
          mt: 2, 
          py: 1.5, 
          borderRadius: 3,
          textTransform: 'none',
          fontSize: 16,
          fontWeight: 600
        }}
      >
        Post
      </Button>

      <PostDialog 
        open={postDialogOpen} 
        onClose={handlePostClose} 
        onPost={onPost}
      />

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMoreClose}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
      >
        <MenuItem onClick={handleLogout}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Logout</ListItemText>
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default Sidebar;
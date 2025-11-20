import React from 'react';
import {
  Box,
  Paper,
  Typography,
  Avatar,
  Button,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction
} from '@mui/material';

const PopularPeople = () => {
  const popularUsers = [
    {
      id: 1,
      name: 'Elon Musk',
      username: '@elonmusk',
      avatar: '/api/placeholder/40/40',
      followers: '100M'
    },
    {
      id: 2,
      name: 'Bill Gates',
      username: '@billgates',
      avatar: '/api/placeholder/40/40',
      followers: '60M'
    },
    {
      id: 3,
      name: 'Oprah Winfrey',
      username: '@oprah',
      avatar: '/api/placeholder/40/40',
      followers: '45M'
    }
  ];

  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <Typography variant="h6" fontWeight="bold" mb={2}>
        Who to follow
      </Typography>
      <List>
        {popularUsers.map((user) => (
          <ListItem key={user.id} sx={{ px: 0 }}>
            <ListItemAvatar>
              <Avatar src={user.avatar} />
            </ListItemAvatar>
            <ListItemText
              primary={
                <Typography variant="subtitle2" fontWeight="bold">
                  {user.name}
                </Typography>
              }
              secondary={
                <Typography variant="caption" color="text.secondary">
                  {user.username}
                </Typography>
              }
            />
            <ListItemSecondaryAction>
              <Button
                variant="outlined"
                size="small"
                sx={{ borderRadius: 3, textTransform: 'none' }}
              >
                Follow
              </Button>
            </ListItemSecondaryAction>
          </ListItem>
        ))}
      </List>
      <Button
        variant="text"
        size="small"
        sx={{ mt: 1, textTransform: 'none', color: 'primary.main' }}
      >
        Show more
      </Button>
    </Paper>
  );
};

export default PopularPeople;
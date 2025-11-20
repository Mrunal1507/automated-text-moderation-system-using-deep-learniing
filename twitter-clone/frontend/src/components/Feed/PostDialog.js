import React, { useState, useEffect } from 'react';
import API from "../../utils/api";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Avatar,
  IconButton,
  Typography
} from '@mui/material';

import {
  Close as CloseIcon,
  Image as ImageIcon,
  EmojiEmotions as EmojiIcon
} from '@mui/icons-material';

import { useExplainableModeration } from '../../utils/explainableModeration';

const PostDialog = ({ open, onClose, onPost }) => {
  const [tweetText, setTweetText] = useState('');
  const [moderationResult, setModerationResult] = useState(null);
  const { moderateText } = useExplainableModeration();

  const handlePost = async () => {
    if (!tweetText.trim()) return;

    try {
      const res = await API.post("/tweets", {
        content: tweetText
      });

      onPost(res.data);

      setTweetText("");
      setModerationResult(null);
      onClose();

    } catch (err) {
      console.error("Tweet upload error:", err.response?.data || err.message);
    }
  };

  const handleClose = () => {
    setTweetText('');
    setModerationResult(null);
    onClose();
  };

  // Real-time moderation
  useEffect(() => {
    if (tweetText.trim()) {
      const result = moderateText(tweetText);
      setModerationResult(result);
    } else {
      setModerationResult(null);
    }
  }, [tweetText, moderateText]);

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between' }}>
        <Typography variant="h6">Compose Tweet</Typography>
        <IconButton onClick={handleClose}><CloseIcon /></IconButton>
      </DialogTitle>

      <DialogContent>
        <Box display="flex" gap={2}>
          <Avatar />
          <Box flex={1}>
            <TextField
              fullWidth
              multiline
              rows={4}
              placeholder="What's happening?"
              variant="standard"
              value={tweetText}
              onChange={(e) => setTweetText(e.target.value)}
              InputProps={{
                disableUnderline: true,
                sx: { fontSize: 20 }
              }}
              error={moderationResult?.status === "rejected"}
              helperText={
                moderationResult?.status === "rejected"
                  ? "Content flagged by moderation"
                  : ""
              }
            />

            <Box display="flex" alignItems="center" gap={1} mt={2}>
              <IconButton size="small"><ImageIcon /></IconButton>
              <IconButton size="small"><EmojiIcon /></IconButton>
              <Box flex={1} />
              <Typography variant="caption">
                {280 - tweetText.length}
              </Typography>
            </Box>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button
          variant="contained"
          onClick={handlePost}
          disabled={
            !tweetText.trim() ||
            tweetText.length > 280 ||
            moderationResult?.status === "rejected"
          }
          sx={{ borderRadius: 3, px: 3 }}
        >
          {moderationResult?.status === "rejected" ? "Cannot Post" : "Tweet"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default PostDialog;

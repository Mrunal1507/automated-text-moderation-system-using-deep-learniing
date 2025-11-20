import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  TextField,
  Box,
  Chip,
  Alert
} from '@mui/material';
import { Warning as WarningIcon, Edit as EditIcon } from '@mui/icons-material';

const RejectionNotification = ({ 
  open, 
  onClose, 
  rejectedPost, 
  onResubmit, 
  timeRemaining 
}) => {
  const [editedContent, setEditedContent] = useState(rejectedPost?.content || '');

  const handleResubmit = () => {
    onResubmit(rejectedPost.id, editedContent);
    onClose();
  };

  if (!rejectedPost) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <WarningIcon color="error" />
        Post Rejected - Edit Required
      </DialogTitle>
      
      <DialogContent>
        <Alert severity="error" sx={{ mb: 2 }}>
          <Typography variant="body2">
            <strong>Your post was rejected:</strong> {rejectedPost.reason}
          </Typography>
          {timeRemaining && (
            <Typography variant="caption" display="block" sx={{ mt: 1 }}>
              ⏰ Time remaining to edit: <strong>{timeRemaining}</strong>
            </Typography>
          )}
        </Alert>

        {rejectedPost.flaggedWords && rejectedPost.flaggedWords.length > 0 && (
          <Box mb={2}>
            <Typography variant="subtitle2" gutterBottom color="error">
              🚫 Specific words that caused rejection:
            </Typography>
            <Box display="flex" gap={0.5} flexWrap="wrap">
              {rejectedPost.flaggedWords.map((word, index) => (
                <Chip 
                  key={index}
                  label={`"${word}"`}
                  color="error"
                  size="small"
                  sx={{ fontWeight: 'bold' }}
                />
              ))}
            </Box>
          </Box>
        )}

        <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
          Edit your post:
        </Typography>
        
        <TextField
          fullWidth
          multiline
          rows={4}
          value={editedContent}
          onChange={(e) => setEditedContent(e.target.value)}
          placeholder="Revise your content to comply with community guidelines..."
          sx={{ mb: 2 }}
        />

        <Typography variant="caption" color="text.secondary">
          Remove or replace the flagged words and try posting again.
        </Typography>
      </DialogContent>
      
      <DialogActions>
        <Button onClick={onClose}>
          Cancel
        </Button>
        <Button 
          color="error"
          onClick={() => {
            onResubmit(rejectedPost.id, null); // null indicates delete
            onClose();
          }}
        >
          Delete Post
        </Button>
        <Button 
          variant="contained" 
          onClick={handleResubmit}
          disabled={!editedContent.trim() || editedContent === rejectedPost.content}
          startIcon={<EditIcon />}
        >
          Resubmit Post
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default RejectionNotification;
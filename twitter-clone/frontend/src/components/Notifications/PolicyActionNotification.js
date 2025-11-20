import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Alert,
  Box,
  Chip
} from '@mui/material';
import { 
  Gavel as PolicyIcon,
  Warning as WarningIcon,
  Block as BanIcon 
} from '@mui/icons-material';

const PolicyActionNotification = ({ open, onClose, action, violation }) => {
  const getIcon = () => {
    switch (action?.type) {
      case 'warning': return <WarningIcon color="warning" />;
      case 'temp_ban': return <BanIcon color="error" />;
      case 'permanent_ban': return <BanIcon color="error" />;
      default: return <PolicyIcon />;
    }
  };

  const getSeverity = () => {
    switch (action?.type) {
      case 'warning': return 'warning';
      case 'temp_ban': return 'error';
      case 'permanent_ban': return 'error';
      default: return 'info';
    }
  };

  const getTitle = () => {
    switch (action?.type) {
      case 'warning': return 'Content Policy Warning';
      case 'temp_ban': return 'Account Temporarily Suspended';
      case 'permanent_ban': return 'Account Permanently Suspended';
      default: return 'Policy Action';
    }
  };

  if (!action) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {getIcon()}
        {getTitle()}
      </DialogTitle>
      
      <DialogContent>
        <Alert severity={getSeverity()} sx={{ mb: 2 }}>
          <Typography variant="body2">
            <strong>Action Taken:</strong> {action.reason}
          </Typography>
          {action.duration > 0 && (
            <Typography variant="caption" display="block" sx={{ mt: 1 }}>
              Duration: {action.duration > 24 * 60 * 60 * 1000 
                ? `${Math.ceil(action.duration / (24 * 60 * 60 * 1000))} days`
                : `${Math.ceil(action.duration / (60 * 60 * 1000))} hours`}
            </Typography>
          )}
        </Alert>

        <Typography variant="subtitle2" gutterBottom>
          Violation Details:
        </Typography>
        
        <Box mb={2}>
          <Chip 
            label={violation?.category || 'Policy Violation'}
            color="error"
            size="small"
            sx={{ mr: 1 }}
          />
          {violation?.level && (
            <Chip 
              label={`${violation.level} severity`}
              variant="outlined"
              size="small"
            />
          )}
        </Box>

        {violation?.toxicWords && violation.toxicWords.length > 0 && (
          <Box mb={2}>
            <Typography variant="caption" color="text.secondary">
              Problematic content: {violation.toxicWords.join(', ')}
            </Typography>
          </Box>
        )}

        <Typography variant="body2" color="text.secondary">
          {action.type === 'warning' 
            ? 'Please review our community guidelines and ensure future posts comply with our policies.'
            : action.type === 'permanent_ban'
            ? 'This action is permanent. You can appeal this decision through our support channels.'
            : 'You can continue using the platform after the suspension period ends.'}
        </Typography>
      </DialogContent>
      
      <DialogActions>
        <Button onClick={onClose} variant="contained">
          Understood
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default PolicyActionNotification;
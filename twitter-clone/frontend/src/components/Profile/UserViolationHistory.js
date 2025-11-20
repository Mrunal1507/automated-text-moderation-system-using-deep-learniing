import React from 'react';
import {
  Paper,
  Typography,
  Box,
  Chip,
  List,
  ListItem,
  ListItemText,
  Divider
} from '@mui/material';
import { getUserViolationSummary } from '../../utils/policyEngine';

const UserViolationHistory = ({ userId }) => {
  const summary = getUserViolationSummary(userId);
  
  if (summary.total === 0) {
    return (
      <Paper sx={{ p: 2, mt: 2 }}>
        <Typography variant="h6" color="success.main">
          ✅ Clean Record
        </Typography>
        <Typography variant="body2" color="text.secondary">
          No policy violations detected.
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper sx={{ p: 2, mt: 2 }}>
      <Typography variant="h6" gutterBottom>
        Account Status
      </Typography>
      
      <Box display="flex" gap={1} mb={2}>
        <Chip 
          label={`${summary.total} Total Violations`}
          color={summary.total > 5 ? 'error' : summary.total > 2 ? 'warning' : 'default'}
          size="small"
        />
        <Chip 
          label={`${summary.recent} Recent (30 days)`}
          color={summary.recent > 3 ? 'error' : summary.recent > 1 ? 'warning' : 'default'}
          size="small"
        />
        <Chip 
          label={summary.status === 'active' ? 'Active' : 'Suspended'}
          color={summary.status === 'active' ? 'success' : 'error'}
          size="small"
        />
      </Box>

      {summary.status !== 'active' && summary.banExpiresAt && (
        <Typography variant="body2" color="error">
          Suspension expires: {new Date(summary.banExpiresAt).toLocaleString()}
        </Typography>
      )}
    </Paper>
  );
};

export default UserViolationHistory;
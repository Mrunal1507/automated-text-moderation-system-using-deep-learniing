import React from 'react';
import {
  Box,
  Typography,
  Chip,
  Alert,
  Paper,
  Divider
} from '@mui/material';
import {
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  Error as ErrorIcon
} from '@mui/icons-material';

const ModerationResult = ({ result, originalText }) => {
  if (!result) return null;

  const getSeverityColor = (severity) => {
    const colors = {
      low: 'warning',
      medium: 'error', 
      high: 'error'
    };
    return colors[severity] || 'success';
  };

  const getSeverityIcon = (status, severity) => {
    if (status === 'approved') return <CheckIcon />;
    if (severity === 'high') return <ErrorIcon />;
    return <WarningIcon />;
  };

  return (
    <Paper elevation={1} sx={{ p: 2, mt: 2, borderRadius: 2 }}>
      <Box display="flex" alignItems="center" gap={1} mb={2}>
        {getSeverityIcon(result.status, result.severity)}
        <Typography variant="h6">
          Moderation Analysis
        </Typography>
        <Chip 
          label={result.status.toUpperCase()} 
          color={result.status === 'approved' ? 'success' : 'error'}
          size="small"
        />
      </Box>

      <Alert 
        severity={result.status === 'approved' ? 'success' : getSeverityColor(result.severity)}
        sx={{ mb: 2 }}
      >
        {result.explanation}
      </Alert>

      {result.flaggedWords.length > 0 && (
        <>
          <Typography variant="subtitle2" gutterBottom>
            Flagged Content:
          </Typography>
          
          <Box 
            sx={{ 
              p: 2, 
              bgcolor: 'grey.50', 
              borderRadius: 1, 
              mb: 2,
              '& .flagged-low': {
                backgroundColor: '#fff3cd',
                padding: '2px 4px',
                borderRadius: '3px',
                cursor: 'help',
                border: '1px solid #ffc107',
                fontWeight: 500
              },
              '& .flagged-medium': {
                backgroundColor: '#f8d7da', 
                padding: '2px 4px',
                borderRadius: '3px',
                cursor: 'help',
                border: '1px solid #dc3545',
                fontWeight: 500
              },
              '& .flagged-high': {
                backgroundColor: '#f5c6cb',
                padding: '2px 4px', 
                borderRadius: '3px',
                cursor: 'help',
                border: '2px solid #dc3545',
                fontWeight: 600,
                animation: 'pulse 2s infinite'
              },
              '@keyframes pulse': {
                '0%': { boxShadow: '0 0 0 0 rgba(220, 53, 69, 0.7)' },
                '70%': { boxShadow: '0 0 0 10px rgba(220, 53, 69, 0)' },
                '100%': { boxShadow: '0 0 0 0 rgba(220, 53, 69, 0)' }
              }
            }}
            dangerouslySetInnerHTML={{ __html: result.highlightedText }}
          />

          <Divider sx={{ my: 2 }} />
          
          <Typography variant="subtitle2" gutterBottom>
            Detailed Analysis:
          </Typography>
          
          {result.flaggedWords.map((flag, index) => (
            <Box key={index} display="flex" alignItems="center" gap={1} mb={1}>
              <Chip 
                label={flag.word}
                color={getSeverityColor(flag.severity)}
                size="small"
                variant={flag.severity === 'high' ? 'filled' : 'outlined'}
              />
              <Box flex={1}>
                <Typography variant="body2" color="text.secondary">
                  <strong>{flag.category}</strong> - {flag.explanation}
                </Typography>
                {flag.matchType && (
                  <Typography variant="caption" color="text.disabled">
                    Detected via: {flag.matchType === 'pattern' ? 'phrase pattern' : 'word match'}
                  </Typography>
                )}
              </Box>
            </Box>
          ))}
        </>
      )}

      <Box display="flex" justifyContent="space-between" alignItems="center" mt={2}>
        <Box>
          <Typography variant="caption" color="text.secondary">
            Confidence: {(result.confidence * 100).toFixed(1)}%
          </Typography>
          {result.contextAnalysis && (
            <Typography variant="caption" display="block" color="text.disabled">
              Context analyzed for accuracy
            </Typography>
          )}
        </Box>
        {result.categories.length > 0 && (
          <Box display="flex" gap={0.5}>
            {result.categories.map(category => (
              <Chip 
                key={category}
                label={category}
                size="small"
                variant="outlined"
                color={category === 'hate' || category === 'violence' ? 'error' : 'default'}
              />
            ))}
          </Box>
        )}
      </Box>
    </Paper>
  );
};

export default ModerationResult;
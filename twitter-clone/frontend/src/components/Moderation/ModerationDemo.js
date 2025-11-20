import React, { useState } from 'react';
import {
  Box,
  Paper,
  TextField,
  Typography,
  Button,
  Divider
} from '@mui/material';
import { useExplainableModeration } from '../../utils/explainableModeration';
import ModerationResult from './ModerationResult';

const ModerationDemo = () => {
  const [testText, setTestText] = useState('');
  const [moderationResult, setModerationResult] = useState(null);
  const { moderateText } = useExplainableModeration();

  const sampleTexts = [
    "I love this beautiful sunset! 🌅",
    "This is spam content buy now click here free money",
    "You are such an idiot and worthless person",
    "I hate all people from that country",
    "Let's kill this project and start fresh", // Context-dependent
    "Learning about historical violence in school"
  ];

  const handleAnalyze = () => {
    if (testText.trim()) {
      const result = moderateText(testText);
      setModerationResult(result);
    }
  };

  const handleSampleText = (sample) => {
    setTestText(sample);
    const result = moderateText(sample);
    setModerationResult(result);
  };

  return (
    <Paper sx={{ p: 3, maxWidth: 800, mx: 'auto', mt: 2 }}>
      <Typography variant="h5" gutterBottom>
        Explainable AI Moderation Demo
      </Typography>
      
      <Typography variant="body2" color="text.secondary" mb={3}>
        Test the AI moderation system that highlights problematic words and provides detailed explanations.
      </Typography>

      <TextField
        fullWidth
        multiline
        rows={4}
        placeholder="Enter text to analyze..."
        value={testText}
        onChange={(e) => setTestText(e.target.value)}
        sx={{ mb: 2 }}
      />

      <Box display="flex" gap={1} mb={3}>
        <Button variant="contained" onClick={handleAnalyze} disabled={!testText.trim()}>
          Analyze Text
        </Button>
        <Button variant="outlined" onClick={() => { setTestText(''); setModerationResult(null); }}>
          Clear
        </Button>
      </Box>

      <Divider sx={{ my: 2 }} />

      <Typography variant="h6" gutterBottom>
        Sample Texts:
      </Typography>
      
      <Box display="flex" flexDirection="column" gap={1} mb={3}>
        {sampleTexts.map((sample, index) => (
          <Button
            key={index}
            variant="text"
            onClick={() => handleSampleText(sample)}
            sx={{ 
              justifyContent: 'flex-start', 
              textAlign: 'left',
              textTransform: 'none',
              p: 1,
              border: '1px solid #e0e0e0',
              borderRadius: 1
            }}
          >
            "{sample}"
          </Button>
        ))}
      </Box>

      {moderationResult && (
        <ModerationResult 
          result={moderationResult} 
          originalText={testText}
        />
      )}
    </Paper>
  );
};

export default ModerationDemo;
// Explainable AI Moderation Module
// Provides word-level highlighting and transparency for content moderation

export const ExplainableModerationEngine = {
  // Flagged words database with categories and severity
  flaggedTerms: {
    hate: {
      words: ['hate', 'racist', 'bigot', 'nazi', 'supremacist'],
      severity: 'high',
      explanation: 'Contains hate speech or discriminatory language'
    },
    violence: {
      words: ['kill', 'murder', 'attack', 'bomb', 'terrorist'],
      severity: 'high', 
      explanation: 'Contains violent or threatening language'
    },
    harassment: {
      words: ['stupid', 'idiot', 'loser', 'ugly', 'worthless'],
      severity: 'medium',
      explanation: 'Contains potentially harassing language'
    },
    spam: {
      words: ['buy now', 'click here', 'free money', 'urgent', 'limited time'],
      severity: 'low',
      explanation: 'Appears to be spam or promotional content'
    }
  },

  // Analyze text and return detailed moderation results
  analyzeText(text) {
    const words = text.toLowerCase().split(/\s+/);
    const flaggedWords = [];
    const categories = new Set();
    let maxSeverity = 'none';

    // Check each word against flagged terms
    words.forEach((word, index) => {
      for (const [category, data] of Object.entries(this.flaggedTerms)) {
        if (data.words.some(flagged => word.includes(flagged))) {
          flaggedWords.push({
            word: word,
            originalIndex: index,
            category: category,
            severity: data.severity,
            explanation: data.explanation,
            position: this.getWordPosition(text, word, index)
          });
          categories.add(category);
          
          if (this.getSeverityLevel(data.severity) > this.getSeverityLevel(maxSeverity)) {
            maxSeverity = data.severity;
          }
        }
      }
    });

    const isApproved = maxSeverity === 'none' || maxSeverity === 'low';
    
    return {
      status: isApproved ? 'approved' : 'rejected',
      confidence: this.calculateConfidence(flaggedWords.length, words.length),
      flaggedWords: flaggedWords,
      categories: Array.from(categories),
      severity: maxSeverity,
      explanation: this.generateExplanation(flaggedWords, categories),
      highlightedText: this.generateHighlightedText(text, flaggedWords)
    };
  },

  // Get word position in original text for highlighting
  getWordPosition(text, word, wordIndex) {
    const words = text.split(/\s+/);
    let position = 0;
    
    for (let i = 0; i < wordIndex; i++) {
      position += words[i].length + 1; // +1 for space
    }
    
    return {
      start: position,
      end: position + word.length
    };
  },

  // Calculate confidence score
  calculateConfidence(flaggedCount, totalWords) {
    if (flaggedCount === 0) return 0.95;
    const ratio = flaggedCount / totalWords;
    return Math.min(0.9, 0.5 + ratio * 0.4);
  },

  // Convert severity to numeric level
  getSeverityLevel(severity) {
    const levels = { none: 0, low: 1, medium: 2, high: 3 };
    return levels[severity] || 0;
  },

  // Generate human-readable explanation
  generateExplanation(flaggedWords, categories) {
    if (flaggedWords.length === 0) {
      return 'Content appears appropriate and follows community guidelines.';
    }

    const categoryExplanations = Array.from(categories).map(cat => 
      this.flaggedTerms[cat]?.explanation
    ).filter(Boolean);

    const severityCounts = flaggedWords.reduce((acc, flag) => {
      acc[flag.severity] = (acc[flag.severity] || 0) + 1;
      return acc;
    }, {});

    let explanation = `Content flagged for: ${categoryExplanations.join(', ')}.`;
    
    if (severityCounts.high) {
      explanation += ` Contains ${severityCounts.high} high-severity violation(s).`;
    }
    if (severityCounts.medium) {
      explanation += ` Contains ${severityCounts.medium} medium-severity issue(s).`;
    }
    if (severityCounts.low) {
      explanation += ` Contains ${severityCounts.low} low-severity concern(s).`;
    }

    return explanation;
  },

  // Generate text with highlighting markup
  generateHighlightedText(text, flaggedWords) {
    if (flaggedWords.length === 0) return text;

    let result = text;
    const sortedFlags = [...flaggedWords].sort((a, b) => b.position.start - a.position.start);

    sortedFlags.forEach(flag => {
      const before = result.substring(0, flag.position.start);
      const flagged = result.substring(flag.position.start, flag.position.end);
      const after = result.substring(flag.position.end);
      
      result = `${before}<mark class="flagged-${flag.severity}" data-category="${flag.category}" title="${flag.explanation}">${flagged}</mark>${after}`;
    });

    return result;
  }
};

// React hook for explainable moderation
export const useExplainableModeration = () => {
  const moderateText = (text) => {
    return ExplainableModerationEngine.analyzeText(text);
  };

  return { moderateText };
};
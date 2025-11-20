// AI Integration utility - Ready for your custom AI model

export const AIConfig = {
  API_ENDPOINT: 'http://localhost:5000/moderate',
  TIMEOUT: 10000 // 10 seconds
};

// Your RoBERTa Model Integration
export const moderateWithCustomAI = async (text) => {
  try {
    const response = await fetch('http://localhost:5000/moderate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text: text }),
      signal: AbortSignal.timeout(AIConfig.TIMEOUT)
    });

    if (!response.ok) {
      throw new Error(`AI API error: ${response.status}`);
    }

    const result = await response.json();
    console.log('AI Response:', result); // Debug log
    
    return {
      status: result.status,
      confidence: result.confidence,
      category: result.category,
      toxic_words: result.toxic_words || [],
      probabilities: result.probabilities,
      reason: result.toxic_words && result.toxic_words.length > 0 
        ? `${result.category} because of word "${result.toxic_words.join('", "')}"`
        : `Content classified as: ${result.category}`
    };

  } catch (error) {
    console.error('RoBERTa AI Moderation Error:', error);
    return fallbackModeration(text);
  }
};

// Fallback moderation when AI is unavailable
const fallbackModeration = (text) => {
  const bannedWords = ['spam', 'hate', 'violence', 'abuse', 'harassment'];
  const isInappropriate = bannedWords.some(word => 
    text.toLowerCase().includes(word)
  );
  
  return {
    status: isInappropriate ? 'rejected' : 'approved',
    confidence: 0.8,
    categories: isInappropriate ? ['inappropriate'] : [],
    reason: isInappropriate ? 'Content violates community guidelines' : null
  };
};

// Batch moderation for multiple texts
export const moderateBatch = async (texts) => {
  try {
    const response = await fetch(`${AIConfig.API_ENDPOINT}/batch`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AIConfig.API_KEY}`,
      },
      body: JSON.stringify({
        texts: texts,
        model: 'your-text-moderation-model'
      })
    });

    const results = await response.json();
    return results;
  } catch (error) {
    console.error('Batch AI Moderation Error:', error);
    return texts.map(text => fallbackModeration(text));
  }
};

// Configuration for different content types
export const getModerationConfig = (contentType) => {
  const configs = {
    tweet: {
      maxLength: 280,
      strictness: 'medium',
      categories: ['hate', 'violence', 'spam']
    },
    comment: {
      maxLength: 500,
      strictness: 'high',
      categories: ['hate', 'violence', 'spam', 'harassment']
    },
    bio: {
      maxLength: 160,
      strictness: 'low',
      categories: ['inappropriate']
    }
  };
  
  return configs[contentType] || configs.tweet;
};
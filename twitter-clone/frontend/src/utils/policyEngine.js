// Automated Policy Engine with User Violation Tracking

export const ViolationLevel = {
  LOW: 'low',
  MEDIUM: 'medium', 
  HIGH: 'high'
};

export const ActionType = {
  WARNING: 'warning',
  TEMP_BAN: 'temp_ban',
  PERMANENT_BAN: 'permanent_ban',
  CONTENT_REMOVAL: 'content_removal'
};

// Get violation level based on AI category
export const getViolationLevel = (category) => {
  const levelMap = {
    'Safe': null,
    'Toxic Comment': ViolationLevel.MEDIUM,
    'Hate Speech': ViolationLevel.HIGH
  };
  return levelMap[category] || ViolationLevel.LOW;
};

// Save user violation
export const recordViolation = (userId, category, content, toxicWords) => {
  const violations = JSON.parse(localStorage.getItem('userViolations') || '{}');
  
  if (!violations[userId]) {
    violations[userId] = {
      totalViolations: 0,
      violations: [],
      currentStatus: 'active',
      banExpiresAt: null
    };
  }

  const violation = {
    id: Date.now().toString(),
    timestamp: new Date().toISOString(),
    category,
    content: content.substring(0, 100),
    toxicWords,
    level: getViolationLevel(category)
  };

  violations[userId].violations.push(violation);
  violations[userId].totalViolations++;
  
  localStorage.setItem('userViolations', JSON.stringify(violations));
  return violation;
};

// Determine action based on violation history
export const determineAction = (userId, currentViolation) => {
  const violations = JSON.parse(localStorage.getItem('userViolations') || '{}');
  const userRecord = violations[userId];
  
  if (!userRecord) return { type: ActionType.WARNING, duration: 0 };

  const recentViolations = userRecord.violations.filter(v => 
    new Date(v.timestamp) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
  );

  const highViolations = recentViolations.filter(v => v.level === ViolationLevel.HIGH).length;
  const totalRecent = recentViolations.length;

  // Policy Rules
  if (currentViolation.level === ViolationLevel.HIGH) {
    if (highViolations >= 3) {
      return { type: ActionType.PERMANENT_BAN, duration: 0, reason: 'Multiple hate speech violations' };
    } else if (highViolations >= 2) {
      return { type: ActionType.TEMP_BAN, duration: 7 * 24 * 60 * 60 * 1000, reason: 'Repeated hate speech' }; // 7 days
    } else {
      return { type: ActionType.TEMP_BAN, duration: 24 * 60 * 60 * 1000, reason: 'Hate speech violation' }; // 24 hours
    }
  }

  if (currentViolation.level === ViolationLevel.MEDIUM) {
    if (totalRecent >= 5) {
      return { type: ActionType.TEMP_BAN, duration: 3 * 24 * 60 * 60 * 1000, reason: 'Multiple toxic comments' }; // 3 days
    } else if (totalRecent >= 3) {
      return { type: ActionType.TEMP_BAN, duration: 12 * 60 * 60 * 1000, reason: 'Repeated toxic behavior' }; // 12 hours
    } else {
      return { type: ActionType.WARNING, duration: 0, reason: 'Toxic comment detected' };
    }
  }

  return { type: ActionType.WARNING, duration: 0, reason: 'Content policy violation' };
};

// Apply action to user
export const applyAction = (userId, action) => {
  const violations = JSON.parse(localStorage.getItem('userViolations') || '{}');
  
  if (!violations[userId]) return;

  if (action.type === ActionType.TEMP_BAN) {
    violations[userId].currentStatus = 'temp_banned';
    violations[userId].banExpiresAt = new Date(Date.now() + action.duration).toISOString();
  } else if (action.type === ActionType.PERMANENT_BAN) {
    violations[userId].currentStatus = 'permanently_banned';
    violations[userId].banExpiresAt = null;
  }

  localStorage.setItem('userViolations', JSON.stringify(violations));
};

// Check if user is currently banned
export const isUserBanned = (userId) => {
  const violations = JSON.parse(localStorage.getItem('userViolations') || '{}');
  const userRecord = violations[userId];
  
  if (!userRecord) return { banned: false };

  if (userRecord.currentStatus === 'permanently_banned') {
    return { banned: true, type: 'permanent', reason: 'Account permanently suspended' };
  }

  if (userRecord.currentStatus === 'temp_banned' && userRecord.banExpiresAt) {
    const banExpiry = new Date(userRecord.banExpiresAt);
    if (new Date() < banExpiry) {
      const timeLeft = Math.ceil((banExpiry - new Date()) / (1000 * 60 * 60)); // hours
      return { 
        banned: true, 
        type: 'temporary', 
        expiresAt: userRecord.banExpiresAt,
        timeLeft: timeLeft > 24 ? `${Math.ceil(timeLeft/24)} days` : `${timeLeft} hours`,
        reason: 'Account temporarily suspended'
      };
    } else {
      // Ban expired, reactivate user
      violations[userId].currentStatus = 'active';
      violations[userId].banExpiresAt = null;
      localStorage.setItem('userViolations', JSON.stringify(violations));
      return { banned: false };
    }
  }

  return { banned: false };
};

// Get user violation summary
export const getUserViolationSummary = (userId) => {
  const violations = JSON.parse(localStorage.getItem('userViolations') || '{}');
  const userRecord = violations[userId];
  
  if (!userRecord) return { total: 0, recent: 0, status: 'active' };

  const recentViolations = userRecord.violations.filter(v => 
    new Date(v.timestamp) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  );

  return {
    total: userRecord.totalViolations,
    recent: recentViolations.length,
    status: userRecord.currentStatus,
    banExpiresAt: userRecord.banExpiresAt
  };
};
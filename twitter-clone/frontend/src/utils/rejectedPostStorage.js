// Rejected Post Management with Edit Timeout

export const RejectedPostStatus = {
  PENDING_EDIT: 'pending_edit',
  EXPIRED: 'expired'
};

// Save rejected post with 1-hour edit window
export const saveRejectedPost = (content, reason, flaggedWords) => {
  const rejectedPost = {
    id: Date.now().toString(),
    content,
    reason,
    flaggedWords,
    rejectedAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(), // 1 hour
    status: RejectedPostStatus.PENDING_EDIT,
    userId: JSON.parse(localStorage.getItem('user') || '{}').email || 'anonymous'
  };

  const existing = JSON.parse(localStorage.getItem('rejectedPosts') || '[]');
  existing.push(rejectedPost);
  localStorage.setItem('rejectedPosts', JSON.stringify(existing));
  
  return rejectedPost;
};

// Get user's rejected posts that can still be edited
export const getEditablePosts = () => {
  const posts = JSON.parse(localStorage.getItem('rejectedPosts') || '[]');
  const userId = JSON.parse(localStorage.getItem('user') || '{}').email || 'anonymous';
  const now = new Date();
  
  return posts.filter(post => 
    post.userId === userId && 
    post.status === RejectedPostStatus.PENDING_EDIT &&
    new Date(post.expiresAt) > now
  );
};

// Update rejected post content
export const updateRejectedPost = (postId, newContent) => {
  const posts = JSON.parse(localStorage.getItem('rejectedPosts') || '[]');
  const postIndex = posts.findIndex(p => p.id === postId);
  
  if (postIndex !== -1) {
    posts[postIndex].content = newContent;
    posts[postIndex].lastEditedAt = new Date().toISOString();
    localStorage.setItem('rejectedPosts', JSON.stringify(posts));
    return posts[postIndex];
  }
  return null;
};

// Remove rejected post (after successful resubmission or expiry)
export const removeRejectedPost = (postId) => {
  const posts = JSON.parse(localStorage.getItem('rejectedPosts') || '[]');
  const filtered = posts.filter(p => p.id !== postId);
  localStorage.setItem('rejectedPosts', JSON.stringify(filtered));
};

// Get time remaining for edit
export const getTimeRemaining = (expiresAt) => {
  const now = new Date();
  const expires = new Date(expiresAt);
  const diff = expires - now;
  
  if (diff <= 0) return null;
  
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  return hours > 0 ? `${hours}h ${remainingMinutes}m` : `${remainingMinutes}m`;
};
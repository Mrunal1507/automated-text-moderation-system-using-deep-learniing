// Sample data for interactive experience
export const sampleUsers = [
  {
    id: 'user1',
    name: 'John Doe',
    username: '@johndoe',
    email: 'john@example.com',
    avatar: '/api/placeholder/40/40'
  },
  {
    id: 'user2', 
    name: 'Jane Smith',
    username: '@janesmith',
    email: 'jane@example.com',
    avatar: '/api/placeholder/40/40'
  },
  {
    id: 'user3',
    name: 'Mike Johnson', 
    username: '@mikej',
    email: 'mike@example.com',
    avatar: '/api/placeholder/40/40'
  }
];

export const sampleTweets = [
  {
    id: 'sample1',
    user: sampleUsers[0],
    content: 'Just built an amazing React app! 🚀 #coding #react #awesome',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    likes: 12, retweets: 3, comments: 5,
    status: 'approved',
    userId: 'john@example.com'
  },
  {
    id: 'sample2',
    user: sampleUsers[1], 
    content: 'Beautiful sunset today! Nature never fails to amaze me 🌅 #nature #peaceful #wonderful',
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    likes: 25, retweets: 8, comments: 12,
    status: 'approved',
    userId: 'jane@example.com'
  },
  {
    id: 'sample3',
    user: sampleUsers[2],
    content: 'Working on AI moderation system. Technology is fantastic! 🤖 #AI #tech #exciting',
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    likes: 18, retweets: 5, comments: 8,
    status: 'approved', 
    userId: 'mike@example.com'
  },
  {
    id: 'sample4',
    user: sampleUsers[0],
    content: 'Feeling really sad today... lost my job 😢 #depressed #difficult #struggling',
    timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    likes: 5, retweets: 1, comments: 15,
    status: 'approved',
    userId: 'john2@example.com'
  }
];
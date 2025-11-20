# Twitter Clone with AI Text Moderation

A Twitter-like social media application built with MERN stack featuring AI-powered text moderation.

## Features

- **Authentication**: Login/Registration system
- **Home Feed**: View and create tweets
- **AI Moderation**: Tweets are automatically moderated before posting
- **Sidebar Navigation**: Home, Notifications, Profile, and More options
- **Popular People**: Suggestions for users to follow
- **Responsive Design**: Built with Material-UI

## Project Structure

```
twitter-clone/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Auth/
│   │   │   │   ├── Login.js
│   │   │   │   └── Register.js
│   │   │   ├── Feed/
│   │   │   │   ├── Feed.js
│   │   │   │   └── PostDialog.js
│   │   │   └── Sidebar/
│   │   │       ├── Sidebar.js
│   │   │       └── PopularPeople.js
│   │   ├── pages/
│   │   │   ├── Home.js
│   │   │   ├── Profile.js
│   │   │   └── Notifications.js
│   │   ├── utils/
│   │   │   └── tweetStorage.js
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
└── backend/ (to be implemented)
```

## Getting Started

1. Navigate to the frontend directory:
   ```bash
   cd twitter-clone/frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

4. Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

## AI Moderation

The application includes a simulated AI moderation system that:
- Reviews tweets before they are posted
- Shows pending tweets in a separate section
- Automatically approves or rejects content based on simple rules
- Provides feedback to users about moderation decisions

## Current Status

✅ Frontend authentication (Login/Register)
✅ Home page with feed
✅ Sidebar navigation
✅ Post dialog
✅ AI text moderation simulation
✅ Tweet storage and status management
⏳ Backend API (to be implemented)
⏳ Real AI integration
⏳ Database integration

## Technologies Used

- **Frontend**: React, Material-UI, React Router
- **State Management**: React Hooks
- **Styling**: Material-UI Theme System
- **Icons**: Material-UI Icons
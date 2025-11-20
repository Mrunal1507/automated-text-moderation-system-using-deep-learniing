# Twitter Clone Backend

## Setup Instructions

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create environment file:
   ```bash
   cp .env.example .env
   ```

3. Update `.env` with your configuration

4. Start development server:
   ```bash
   npm run dev
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Tweets
- `GET /api/tweets` - Get all approved tweets
- `POST /api/tweets` - Create new tweet

### AI Moderation
- `POST /api/moderation/analyze` - Analyze text with AI model

## AI Model Integration

The `/api/moderation/analyze` endpoint is ready for your AI model integration. Update the `routes/moderation.js` file to connect with your trained model.
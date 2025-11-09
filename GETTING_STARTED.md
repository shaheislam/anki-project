# Getting Started with Flashcard Backend

Welcome! This guide will get you up and running in 5 minutes.

## What You Built

A **production-ready flashcard backend** with:
- ✅ User authentication (JWT)
- ✅ Flashcard creation and management
- ✅ Intelligent spaced repetition (SM-2 algorithm)
- ✅ Study sessions with scheduling
- ✅ Progress tracking
- ✅ RESTful API
- ✅ TypeScript + Node.js + SQLite

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment

The `.env` file is already configured with development defaults:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
JWT_EXPIRES_IN="7d"
PORT=3001
NODE_ENV="development"
```

⚠️ **Important**: Change `JWT_SECRET` before deploying to production!

### 3. Initialize Database

```bash
npx prisma generate
npx prisma migrate dev --name init
```

This creates the SQLite database (`dev.db`) with all tables.

### 4. Start the Server

```bash
npm run dev
```

You'll see:
```
🚀 Server running on http://localhost:3001
📚 Environment: development
📖 API Docs: http://localhost:3001/health
```

### 5. Test the API

Run the included test script:

```bash
./test-api.sh
```

Or manually test with curl:

```bash
# Health check
curl http://localhost:3001/health

# Register a user
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "username": "testuser",
    "password": "password123"
  }'
```

## Project Structure

```
anki-project/
├── src/
│   ├── algorithms/
│   │   └── sm2.ts              # Spaced repetition algorithm
│   ├── config/
│   │   ├── database.ts         # Prisma client
│   │   └── env.ts              # Environment validation
│   ├── middleware/
│   │   └── auth.middleware.ts  # JWT authentication
│   ├── routes/
│   │   ├── auth.routes.ts      # User registration/login
│   │   ├── decks.routes.ts     # Deck management
│   │   ├── cards.routes.ts     # Card management
│   │   └── study.routes.ts     # Study sessions
│   ├── utils/
│   │   └── auth.ts             # Auth helpers
│   └── index.ts                # Express app
├── prisma/
│   └── schema.prisma           # Database schema
├── dev.db                      # SQLite database (created after migration)
├── .env                        # Environment variables
├── API.md                      # Complete API documentation
├── README.md                   # Full documentation
└── test-api.sh                 # API test script
```

## How It Works

### 1. User Registration & Login

```typescript
// Register
POST /api/auth/register
{
  "email": "user@example.com",
  "username": "john_doe",
  "password": "secure_password"
}

// Returns JWT token
{
  "user": { ... },
  "token": "eyJhbGciOiJIUz..."
}
```

### 2. Create Decks and Cards

```typescript
// Create a deck
POST /api/decks
Authorization: Bearer <token>
{
  "name": "Spanish Vocabulary",
  "description": "Common words"
}

// Add cards to deck
POST /api/cards
{
  "deckId": "deck-uuid",
  "front": "Hola",
  "back": "Hello"
}
```

### 3. Study with Spaced Repetition

```typescript
// Get next card to review
GET /api/study/deck/{deckId}/due

// Submit answer (0-5 quality)
POST /api/study/answer
{
  "cardId": "card-uuid",
  "quality": 4  // 0=blackout, 5=perfect
}
```

The **SM-2 algorithm** automatically schedules when to review each card:
- Quality < 3: Review again tomorrow
- Quality ≥ 3: Progressive intervals (1 day → 6 days → 15 days...)

### 4. Track Progress

```typescript
GET /api/study/stats

// Returns:
{
  "totalCards": 150,
  "dueCards": 12,
  "reviewsToday": 25,
  "totalDecks": 5
}
```

## What's Next?

### Build a Frontend

Create a web or mobile app that consumes this API:

**Recommended stacks:**
- **Web**: React + Next.js, Vue + Nuxt, Svelte + SvelteKit
- **Mobile**: React Native, Flutter, Swift/Kotlin

**Key features to implement:**
- Login/Register pages
- Deck browser
- Card creation form
- Study interface (show front → reveal back → grade)
- Statistics dashboard

### Deploy to Production

1. **Choose a hosting platform:**
   - Railway.app (easiest)
   - Render.com
   - Fly.io
   - DigitalOcean App Platform
   - AWS/GCP/Azure

2. **Migrate to PostgreSQL** (recommended for production):
   ```prisma
   // prisma/schema.prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```

3. **Set environment variables:**
   ```env
   DATABASE_URL="postgresql://user:pass@host:5432/db"
   JWT_SECRET="long-random-secure-string"
   NODE_ENV="production"
   ```

4. **Add production features:**
   - Rate limiting (`express-rate-limit`)
   - CORS configuration
   - Logging (`winston`, `pino`)
   - Monitoring (Sentry, DataDog)
   - Email verification
   - Password reset

### Enhance the Algorithm

Try the **FSRS algorithm** (more accurate than SM-2):
- https://github.com/open-spaced-repetition/fsrs.js

### Add Advanced Features

- 📸 Image/audio support for cards
- 🎯 Cloze deletion cards
- 🏷️ Tag system
- 📊 Advanced analytics
- 👥 Shared/public decks
- 📱 Mobile push notifications
- 🎮 Gamification (streaks, achievements)
- 🌐 Export/import (CSV, JSON, Anki format)

## Common Commands

```bash
# Development
npm run dev              # Start dev server with hot reload
npm run build            # Build TypeScript to JavaScript
npm start                # Run production build

# Database
npx prisma studio        # Open database GUI
npx prisma migrate dev   # Create new migration
npx prisma migrate reset # Reset database (WARNING: deletes data)

# Testing
npm test                 # Run tests (when added)

# Linting
npm run lint             # Check code quality
npm run format           # Format code with Prettier
```

## Troubleshooting

### Port already in use
```bash
# Change PORT in .env
PORT=3002
```

### Database errors
```bash
# Reset database
npx prisma migrate reset

# Regenerate Prisma client
npx prisma generate
```

### JWT errors
Make sure `JWT_SECRET` is at least 32 characters long.

## Resources

- 📖 [Full API Documentation](API.md)
- 📚 [Complete README](README.md)
- 🧠 [SM-2 Algorithm](https://en.wikipedia.org/wiki/SuperMemo#SM-2_algorithm)
- 🔧 [Prisma Docs](https://www.prisma.io/docs)
- 🚀 [Express.js Docs](https://expressjs.com)

## Support

For questions or issues:
1. Check the [API.md](API.md) documentation
2. Review the [README.md](README.md) for detailed info
3. Run `./test-api.sh` to verify everything works

Happy coding! 🎉

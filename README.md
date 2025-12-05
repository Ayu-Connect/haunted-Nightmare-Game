# Haunted AI Game Master

A web-based multiplayer horror story game where an AI acts as the game master, narrating atmospheric scenes, spawning enemies, and generating puzzles. Built for the Kiroween hackathon "Costume Contest".

## Overview

The Haunted AI Game Master creates a branching narrative horror experience where player choices affect outcomes, fear levels, and survival. The game delivers psychological horror through a chat-style interface with an AI-driven narrative that adapts to your decisions.

## Features

- **Immersive Landing Page**: Atmospheric haunted pumpkin yard with interactive Story Mode button
- **AI-Driven Narrative**: Dynamic story generation that responds to your choices
- **Fear Escalation System**: Intensity increases as your fear meter rises (0-100)
- **Checkpoint System**: Save your progress and restart from key moments after death
- **Atmospheric Horror**: PG-13 psychological horror focused on tension and dread
- **Branching Choices**: Every decision matters, with 2-3 meaningful options per scene
- **No Soft-Locks**: Always have a path forward, never get stuck
- **Multiplayer Mode** (Experimental): Collaborative horror experience with character classes and interactive grid-based exploration

## Tech Stack

- **Frontend**: Next.js 14.2 with React 18, TypeScript, Tailwind CSS
- **API Layer**: Next.js API routes
- **AI Integration**: Google Gemini API (gemini-pro)
- **State Management**: In-memory store with session expiry (extensible to Redis/database)
- **Testing**: Jest with React Testing Library
- **Dependencies**: uuid for session IDs, @google/generative-ai for AI integration

## Architecture

```
┌─────────────────┐
│   Next.js App   │
│   (Frontend)    │
└────────┬────────┘
         │ HTTP/JSON
         ▼
┌─────────────────┐
│  API Routes     │
│  /api/game/*    │
└────────┬────────┘
         │
    ┌────┴────┐
    ▼         ▼
┌─────────┐ ┌──────────────┐
│  Game   │ │  AI Service  │
│ Engine  │ │  (Narrative) │
└─────────┘ └──────────────┘
    │
    ▼
┌─────────────────┐
│  State Store    │
│  (In-memory)    │
└─────────────────┘
```

## Game Mechanics

### Fear Meter
Your fear level (0-100) affects the game's intensity:
- **0-30**: Low intensity, atmospheric exploration
- **31-60**: Medium intensity, increasing tension
- **61-85**: High intensity, urgent situations
- **86-100**: Critical intensity, peak horror

### Threat Level
Measures immediate danger in the current scene (0-10 scale), influencing enemy encounters and fatal outcome probability.

### Checkpoints
The game automatically saves your progress at key story moments. When you die, you can restart from your last checkpoint or begin a new session.

## API Endpoints

All endpoints are rate-limited to 30 requests per minute per IP address.

- `POST /api/game/start` - Start a new game session
- `POST /api/game/action` - Submit a player choice
- `POST /api/game/restart` - Restart from checkpoint or new game
- `GET /api/game/state/:sessionId` - Get current game state

See [docs/API.md](docs/API.md) for detailed API documentation.

## Development

### Prerequisites
- Node.js 20+
- npm or yarn
- Google Gemini API key

### Setup
```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Add your Gemini API key to .env.local:
# GEMINI_API_KEY=your_api_key_here

# Add background image (optional)
# Place bg-haunted-yard.png in the public/ folder for landing page background

# Run development server
npm run dev

# Run tests
npm test

# Run tests in watch mode
npm run test:watch
```

### Implementation Status

**Completed:**
- ✅ Core type definitions (GameState, Scene, Choice, etc.)
- ✅ Game state store with session management and expiry
- ✅ Game engine with fear meter, threat level, and checkpoint system
- ✅ AI service with Google Gemini API integration
- ✅ Dynamic scene generation with fear-based tone adjustment
- ✅ Soft-lock prevention and progression validation
- ✅ Fallback scene templates for AI failures
- ✅ Exponential backoff retry logic
- ✅ API middleware with rate limiting and error handling
- ✅ All API endpoints (/api/game/*)
- ✅ All frontend components (GameInterface, SceneDisplay, FearMeter, DeathScreen)

**In Progress:**
- 🔄 Unit and integration tests

### Project Structure
```
types/
  index.ts         # Shared TypeScript types (GameState, Scene, Choice, etc.)
lib/
  aiService.ts     # Google Gemini integration and scene generation
  gameEngine.ts    # Core game logic and state management
  gameStateStore.ts # In-memory session storage
  gameTypes.ts     # Multiplayer game types (Room, Player, MultiplayerScene)
  apiMiddleware.ts # Rate limiting, validation, error handling
  contentFilter.ts # PG-13 content filtering
  utils.ts         # Utility functions
app/
  page.tsx         # Landing page with atmospheric background
  api/game/        # API route handlers
    start/         # Start new game
    action/        # Process player actions
    restart/       # Restart from checkpoint
    state/         # Get game state
components/        # React components
  GameInterface.tsx      # Single-player game interface
  SceneDisplay.tsx       # Scene narrative display
  FearMeter.tsx          # Fear level indicator
  DeathScreen.tsx        # Death and restart screen
  MultiplayerGameClient.tsx # Multiplayer game interface (experimental)
public/
  bg-haunted-yard.png # Landing page background image
```

## Content Guidelines

The game maintains PG-13 content boundaries:
- Psychological horror and atmospheric dread
- No explicit gore or violence
- No sexual content
- Horror through implication and suggestion

## Contributing

This project was built for the Kiroween hackathon. Contributions are welcome!

## License

MIT

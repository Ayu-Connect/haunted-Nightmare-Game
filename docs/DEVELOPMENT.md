# Development Guide

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env.local`:
```bash
cp .env.example .env.local
```

3. Add your Gemini API key to `.env.local`:
```
GEMINI_API_KEY=your-key-here
```

4. Add background image (optional):
   - Place `bg-haunted-yard.png` in the `public/` folder
   - This provides the atmospheric landing page background
   - If missing, the landing page will use a black background

5. Run development server:
```bash
npm run dev
```

6. Open http://localhost:3000

## Project Structure

```
haunted-ai-game-master/
├── app/
│   ├── api/game/          # API routes
│   │   ├── start/
│   │   ├── action/
│   │   ├── restart/
│   │   └── state/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx           # Landing page with Story Mode button
├── components/            # React components
│   ├── GameInterface.tsx         # Single-player interface
│   ├── SceneDisplay.tsx          # Scene narrative display
│   ├── FearMeter.tsx             # Fear level indicator
│   ├── DeathScreen.tsx           # Death and restart screen
│   └── MultiplayerGameClient.tsx # Multiplayer interface (experimental)
├── lib/                   # Core logic
│   ├── gameEngine.ts      # Game state management
│   ├── aiService.ts       # AI integration
│   ├── gameStateStore.ts  # State persistence
│   ├── gameTypes.ts       # Multiplayer types (Room, Player, Scene)
│   ├── contentFilter.ts   # Content safety
│   └── utils.ts           # Utilities
├── types/
│   └── index.ts           # TypeScript types
├── public/
│   └── bg-haunted-yard.png # Landing page background
├── __tests__/             # Tests
│   └── gameEngine.test.ts
└── docs/                  # Documentation
    ├── API.md             # API endpoint documentation
    ├── DEVELOPMENT.md     # This file
    ├── GAME_MECHANICS.md  # Game mechanics details
    └── MULTIPLAYER.md     # Multiplayer mode documentation (experimental)
```

## Testing

Run tests:
```bash
npm test
```

Watch mode:
```bash
npm run test:watch
```

## Key Components

### Single-Player Mode

#### Game Engine (`lib/gameEngine.ts`)
- Session management
- Fear meter calculations
- Checkpoint system
- Death handling

#### AI Service (`lib/aiService.ts`)
- Scene generation
- Content filtering
- Retry logic
- Fallback scenes

#### Game State Store (`lib/gameStateStore.ts`)
- In-memory state storage
- Session expiry (24 hours)
- Cleanup utilities

#### API Middleware (`lib/apiMiddleware.ts`)
- Rate limiting (30 requests/minute per IP)
- Request body validation
- Centralized error handling
- Standardized error responses

### Multiplayer Mode (Experimental)

#### MultiplayerGameClient (`components/MultiplayerGameClient.tsx`)
- Collaborative storytelling interface
- Character class selection (Hunter, Seer, Rogue, Scholar)
- Grid-based movement system (12x6 courtyard)
- Keyboard controls (WASD/Arrow keys)
- Pumpkin tile interactions
- Real-time room state polling

#### Game Types (`lib/gameTypes.ts`)
- Room, Player, and Scene interfaces for multiplayer
- Separate from single-player types in `types/index.ts`

**Note**: Multiplayer mode requires additional API endpoints (`/api/rooms/*`) that are not yet implemented. See `docs/MULTIPLAYER.md` for details.

## Adding New Features

### New Scene Tags
Add to `SceneMetadata.tags` in `types/index.ts`

### New Risk Levels
Update `Choice.riskLevel` type and related UI

### Custom AI Models
Modify `lib/aiService.ts` to use different Gemini models (e.g., gemini-pro, gemini-1.5-pro)

### Persistent Storage
Replace `GameStateStore` with Redis/database implementation

## Performance Tips

- AI responses are cached in fallback scenarios
- State updates are immutable
- Frontend uses debouncing for rapid actions
- Session cleanup runs periodically

## Debugging

Enable verbose logging:
```typescript
// In lib/aiService.ts
console.log('AI Request:', systemPrompt, userPrompt);
console.log('AI Response:', content);
```

Check game state:
```bash
GET /api/game/state/:sessionId
```

## Common Issues

### AI Service Errors
- Check API key in `.env.local`
- Verify Gemini API quota
- Review retry logic in `aiService.ts`

### Session Not Found
- Sessions expire after 24 hours
- Check `gameStateStore.cleanup()`

### Content Filtering
- Review `contentFilter.ts` patterns
- Adjust system prompt in `aiService.ts`

### Rate Limiting
- Default: 30 requests per minute per IP
- Adjust `MAX_REQUESTS_PER_WINDOW` in `apiMiddleware.ts`
- Rate limit store auto-cleans expired entries

### Request Validation Errors
- Ensure all required fields are present in POST requests
- Check `validateRequestBody()` in `apiMiddleware.ts`
- Review error details in response for missing fields

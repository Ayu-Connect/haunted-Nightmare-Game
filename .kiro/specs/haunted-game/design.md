# Design Document – Haunted AI Game Master

## Overview

The Haunted AI Game Master is a web-based horror game where an AI narrates atmospheric scenes and responds to player choices. The system uses a stateful architecture with immutable state updates, REST API endpoints, and AI-powered narrative generation. The frontend presents a chat-style interface with dark theming, while the backend manages game logic, state persistence, and AI integration.

## Architecture

### High-Level Architecture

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

### Technology Stack

- **Frontend**: Next.js 14+ with React, TypeScript, Tailwind CSS
- **API Layer**: Next.js API routes (`/api/game/*`)
- **AI Integration**: Google Gemini API (gemini-pro model)
- **State Management**: In-memory store (can be extended to Redis/database)
- **Shared Types**: TypeScript types in `types/index.ts`

## Components and Interfaces

### 1. Game State Management

**GameState Interface**
```typescript
interface GameState {
  sessionId: string;
  playerId: string;
  currentLocation: string;
  locationHistory: string[];
  fearMeter: number; // 0-100
  threatLevel: number; // 0-10
  playerStats: PlayerStats;
  inventory: string[];
  checkpoints: Checkpoint[];
  isAlive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface PlayerStats {
  health: number;
  sanity: number;
  courage: number;
}

interface Checkpoint {
  id: string;
  state: Partial<GameState>;
  timestamp: Date;
  location: string;
}
```

**State Store**
- In-memory Map: `sessionId -> GameState`
- Immutable updates using spread operators
- Automatic checkpoint creation at key story moments

### 2. Scene Generation

**Scene Interface**
```typescript
interface Scene {
  narrative: string; // 2nd person atmospheric description
  location: string;
  threat: string; // Current danger/mystery
  choices: Choice[];
  fearImpact: number; // How much this scene affects fear
  metadata: SceneMetadata;
}

interface Choice {
  id: string;
  text: string;
  riskLevel: 'low' | 'medium' | 'high';
  requiresItem?: string;
}

interface SceneMetadata {
  intensity: 'low' | 'medium' | 'high' | 'critical';
  tags: string[]; // e.g., ['puzzle', 'combat', 'exploration']
  canCheckpoint: boolean;
}
```

**Scene Generator**
- Uses AI service with system prompt defining horror style
- Incorporates current GameState (fear meter, threat level, location)
- Ensures 2-3 choices per scene
- Validates that at least one choice allows progression
- Adjusts tone based on fear meter thresholds

### 3. Game Engine

**Core Functions**

```typescript
// Initialize new game session
function createSession(playerId: string): GameState

// Process player action and generate next scene
function processAction(
  sessionId: string, 
  choiceId: string
): { state: GameState; scene: Scene }

// Update fear meter based on events
function updateFearMeter(
  currentFear: number, 
  delta: number, 
  threatLevel: number
): number

// Check if fear crossed critical threshold
function checkFearThreshold(
  oldFear: number, 
  newFear: number
): boolean

// Generate death scene and options
function handleDeath(
  sessionId: string, 
  cause: string
): DeathResult

// Restore from checkpoint
function restoreCheckpoint(
  sessionId: string, 
  checkpointId: string
): GameState

// Create checkpoint at current state
function createCheckpoint(state: GameState): Checkpoint
```

**Fear Escalation Logic**
- Thresholds: 0-30 (low), 31-60 (medium), 61-85 (high), 86-100 (critical)
- Each threshold increases:
  - Narrative urgency (shorter sentences, more intense verbs)
  - Fatal outcome probability (+15% per tier)
  - Enemy encounter frequency
  - Puzzle difficulty

### 4. AI Service Integration

**AI Prompt Structure**

```typescript
interface AIPromptContext {
  systemPrompt: string; // Horror style guidelines
  gameState: GameState;
  previousScene: Scene | null;
  playerAction: string;
  constraints: {
    tone: 'atmospheric' | 'urgent' | 'desperate';
    minChoices: number;
    maxChoices: number;
    contentRating: 'PG-13';
  };
}
```

**System Prompt Template**
```
You are a horror game master. Generate atmospheric scenes in 2nd person.
Current fear level: {fearMeter}/100
Threat level: {threatLevel}/10
Location: {currentLocation}

Style requirements:
- Use "you" perspective
- {intensity} intensity horror
- No humor, maintain tension
- PG-13 content (psychological horror, no explicit gore/sexual content)
- Provide {minChoices}-{maxChoices} clear choices
- Ensure at least one choice allows progression

Generate a scene with: narrative, threat description, and choices.
```

### 5. API Endpoints

**POST /api/game/start**
- Creates new session
- Returns: `{ sessionId, initialScene }`

**POST /api/game/action**
- Body: `{ sessionId, choiceId }`
- Validates choice
- Updates state
- Generates next scene
- Returns: `{ scene, gameState: { fearMeter, threatLevel, isAlive } }`

**POST /api/game/restart**
- Body: `{ sessionId, checkpointId? }`
- Restores from checkpoint or creates new session
- Returns: `{ sessionId, scene }`

**GET /api/game/state/:sessionId**
- Returns current game state (sanitized for client)

### 6. Frontend Components

**GameInterface Component**
- Chat-style message display
- Scene narrative rendering
- Choice buttons (2-3 per scene)
- Fear meter visualization (subtle, atmospheric)
- Inventory display

**SceneDisplay Component**
- Renders narrative with typewriter effect
- Highlights location and threat
- Displays choices as interactive cards

**FearMeter Component**
- Visual indicator (progress bar or custom graphic)
- Color shifts: green → yellow → orange → red
- Subtle pulse animation at high levels

**DeathScreen Component**
- Cinematic death description
- "Restart from Checkpoint" button
- "New Game" button
- Death statistics (optional)

## Data Models

### State Persistence

**In-Memory Store (Initial Implementation)**
```typescript
class GameStateStore {
  private states: Map<string, GameState>;
  
  get(sessionId: string): GameState | null;
  set(sessionId: string, state: GameState): void;
  delete(sessionId: string): void;
  cleanup(): void; // Remove old sessions
}
```

**Future: Database Schema**
```sql
-- For persistent storage
CREATE TABLE game_sessions (
  session_id VARCHAR(36) PRIMARY KEY,
  player_id VARCHAR(36) NOT NULL,
  state JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE checkpoints (
  checkpoint_id VARCHAR(36) PRIMARY KEY,
  session_id VARCHAR(36) REFERENCES game_sessions(session_id),
  state JSONB NOT NULL,
  location VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Shared Types Package

Location: `packages/shared/types.ts`

Export all interfaces:
- GameState
- Scene
- Choice
- PlayerStats
- Checkpoint
- DeathResult

## Error Handling

### API Error Responses

```typescript
interface ErrorResponse {
  error: string;
  code: string;
  details?: any;
}
```

**Error Codes**
- `SESSION_NOT_FOUND` (404): Invalid session ID or expired session
- `INVALID_CHOICE` (400): Choice ID not available in current scene
- `INVALID_REQUEST` (400): Missing required fields in request body
- `CHECKPOINT_NOT_FOUND` (404): Checkpoint doesn't exist
- `MISSING_REQUIRED_ITEM` (400): Required item not in inventory
- `AI_SERVICE_ERROR` (503): AI generation failed
- `RATE_LIMIT_EXCEEDED` (429): Too many requests (30/minute per IP)
- `INTERNAL_SERVER_ERROR` (500): Unexpected error

### Error Recovery Strategies

1. **AI Service Failure**
   - Retry with exponential backoff (max 3 attempts)
   - Fall back to template-based scene generation
   - Log error and continue with degraded experience

2. **Invalid State**
   - Validate state before updates
   - Reject invalid transitions
   - Return error with current valid state

3. **Session Expiry**
   - Auto-cleanup sessions older than 24 hours
   - Return clear error message
   - Offer "New Game" option

4. **Choice Validation**
   - Verify choice exists in current scene
   - Check item requirements
   - Provide helpful error message

### Soft-Lock Prevention

```typescript
function validateSceneProgression(scene: Scene): boolean {
  // Ensure at least one choice doesn't lead to immediate death
  const safeChoices = scene.choices.filter(c => c.riskLevel !== 'high');
  return safeChoices.length > 0;
}

function ensureProgression(scene: Scene): Scene {
  if (!validateSceneProgression(scene)) {
    // Add a safe choice
    scene.choices.push({
      id: generateId(),
      text: "Look for another way forward",
      riskLevel: 'low'
    });
  }
  return scene;
}
```

## Testing Strategy

### Unit Tests

**Game Engine Tests**
- `createSession()` generates valid initial state
- `updateFearMeter()` respects 0-100 bounds
- `checkFearThreshold()` detects threshold crossings
- `createCheckpoint()` captures state correctly
- `restoreCheckpoint()` restores state accurately

**State Management Tests**
- Immutable updates don't mutate original state
- State store get/set operations work correctly
- Cleanup removes old sessions

**Validation Tests**
- Choice validation rejects invalid IDs
- Scene validation ensures 2-3 choices
- Content filtering blocks inappropriate content

### Integration Tests

**API Endpoint Tests**
- POST /api/game/start creates session and returns scene
- POST /api/game/action processes valid choices
- POST /api/game/action rejects invalid choices
- POST /api/game/restart restores from checkpoint
- Error responses have correct format

**AI Integration Tests**
- AI service generates valid scene structure
- System prompt includes all required context
- Fear level affects narrative tone
- Content stays within PG-13 boundaries

### End-to-End Tests

**User Flow Tests**
- Complete game session from start to death
- Checkpoint save and restore
- Fear escalation through multiple scenes
- Choice consequences affect state
- Death screen and restart options

**Edge Case Tests**
- Maximum fear meter behavior
- Multiple rapid actions
- Session expiry handling
- AI service timeout/failure

### Manual Testing Checklist

- [ ] Atmospheric horror tone maintained throughout
- [ ] No soft-lock situations encountered
- [ ] Fear escalation feels natural
- [ ] Death scenes are impactful but appropriate
- [ ] UI is readable with dark theme
- [ ] Choices are clear and meaningful
- [ ] Narrative stays in 2nd person
- [ ] No humor breaks immersion

## Performance Considerations

### Response Time Targets
- API endpoints: < 200ms (excluding AI generation)
- AI scene generation: < 3 seconds
- State updates: < 50ms

### Optimization Strategies
- Cache AI responses for common scenarios
- Pregenerate scene templates
- Lazy load scene history
- Implement request debouncing on frontend

### Scalability Notes
- In-memory store suitable for hackathon/demo
- For production: migrate to Redis or PostgreSQL
- Consider AI response streaming for faster perceived performance
- Implement rate limiting per player

## Security Considerations

### Input Validation
- Sanitize all player inputs
- Validate session IDs (UUID format)
- Verify choice IDs exist in current scene
- Rate limit API requests (30 requests/minute per IP)
- Validate required fields in request bodies
- Automatic cleanup of expired rate limit entries

### Content Safety
- Filter AI responses for inappropriate content
- Implement content moderation layer
- Log flagged content for review
- Provide user reporting mechanism

### Session Security
- Generate cryptographically secure session IDs
- Implement session expiry
- Don't expose internal state details to client
- Validate session ownership (future: with auth)

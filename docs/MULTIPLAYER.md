# Multiplayer Mode (Experimental)

## Overview

The multiplayer mode is an experimental feature that allows multiple players to experience the haunted mansion together. Players collaborate to make story choices while exploring a grid-based courtyard with their chosen character class.

## Status

⚠️ **Experimental Feature** - This component is currently in development and requires additional backend API endpoints to function.

## Features

### Character Classes

Players choose from four character classes, each with unique flavor:

- **Hunter**: Front-line investigator, brave but reckless
- **Seer**: Feels what the house is thinking before others do
- **Rogue**: Sneaks through the dark and dodges trouble
- **Scholar**: Knows too much about old curses

### Interactive Grid

- **12x6 grid-based courtyard** for player movement
- **WASD or Arrow Keys** for navigation
- **Pumpkin tiles** (🎃) that trigger special events when stepped on
- **Real-time position tracking** with visual indicators

### Collaborative Storytelling

- **Shared narrative** that all players experience together
- **Collective choice-making** where any player can select the next action
- **Threat level display** showing current danger
- **Ending detection** that concludes the story for all players

## Component Architecture

### MultiplayerGameClient Component

**Location**: `components/MultiplayerGameClient.tsx`

**Props**:
```typescript
interface Props {
  roomId: string; // Unique identifier for the multiplayer room
}
```

**State Management**:
- Room state (players, scene, choices)
- Player character class selection
- Grid position (x, y coordinates)
- Loading and error states
- Last triggered event

### Data Types

**Location**: `lib/gameTypes.ts`

```typescript
interface Room {
  id: string;
  players: Player[];
  scene: MultiplayerScene;
  createdAt: Date;
  updatedAt: Date;
}

interface Player {
  id: string;
  name: string;
  joinedAt: Date;
}

interface MultiplayerScene {
  title?: string;
  text: string;
  choices: string[];
  threat: string;
  isEnding: boolean;
}
```

## Required API Endpoints

The multiplayer component requires the following API endpoints (not yet implemented):

### GET /api/rooms/state/:roomId

Retrieve current room state including players and scene.

**Response**:
```json
{
  "id": "room-uuid",
  "players": [
    { "id": "player-1", "name": "Alice", "joinedAt": "2025-12-05T10:30:00Z" },
    { "id": "player-2", "name": "Bob", "joinedAt": "2025-12-05T10:31:00Z" }
  ],
  "scene": {
    "title": "The Entrance Hall",
    "text": "You stand in a dimly lit entrance hall...",
    "choices": [
      "Investigate the portrait",
      "Climb the stairs",
      "Enter the dining room"
    ],
    "threat": "low",
    "isEnding": false
  },
  "createdAt": "2025-12-05T10:30:00Z",
  "updatedAt": "2025-12-05T10:35:00Z"
}
```

### POST /api/rooms/choice

Submit a player's choice for the room.

**Request**:
```json
{
  "roomId": "room-uuid",
  "choiceIndex": 0
}
```

**Response**: Updated Room object (same structure as GET /api/rooms/state/:roomId)

## User Experience Flow

1. **Room Entry**: Player joins a room via roomId
2. **Character Selection**: Player chooses a character class (Hunter, Seer, Rogue, Scholar)
3. **Grid Exploration**: Player moves around the courtyard using keyboard controls
4. **Pumpkin Events**: Stepping on pumpkin tiles triggers atmospheric messages
5. **Story Progression**: Players read the shared narrative and make choices together
6. **Ending**: When the story concludes, players can refresh or create a new room

## Technical Details

### Polling Mechanism

The component polls the room state every 2.5 seconds to keep all players synchronized:

```typescript
useEffect(() => {
  fetchRoom();
  const id = setInterval(fetchRoom, 2500);
  return () => clearInterval(id);
}, [roomId]);
```

### Keyboard Controls

- **W / Arrow Up**: Move north
- **S / Arrow Down**: Move south
- **A / Arrow Left**: Move west
- **D / Arrow Right**: Move east

Movement is clamped to grid boundaries (0-11 for x, 0-5 for y).

### Grid Layout

- **Width**: 12 cells
- **Height**: 6 cells
- **Pumpkin Tiles**: Fixed positions at (2,4), (5,3), (8,4), (10,3)
- **Player Start**: Center bottom (6, 5)

## Styling

The multiplayer interface uses a dark horror theme consistent with the single-player mode:

- **Background**: Black to slate gradient
- **Accent Colors**: Red and orange for horror atmosphere
- **Grid Cells**: Dark slate with orange borders
- **Player Indicator**: Orange glow effect with character initial
- **Pumpkins**: Orange background with yellow emoji

## Future Enhancements

Potential improvements for the multiplayer experience:

- [ ] Implement backend API endpoints (/api/rooms/*)
- [ ] Add real-time WebSocket communication instead of polling
- [ ] Show all players' positions on the grid
- [ ] Add player-specific inventory and stats
- [ ] Implement voting system for choices
- [ ] Add chat functionality
- [ ] Create lobby system for room creation/joining
- [ ] Add player authentication
- [ ] Implement room persistence (database storage)
- [ ] Add spectator mode
- [ ] Create different map layouts beyond the courtyard

## Integration with Existing Game

The multiplayer mode is separate from the single-player experience:

- **Single-Player**: Uses `GameInterface.tsx` with `/api/game/*` endpoints
- **Multiplayer**: Uses `MultiplayerGameClient.tsx` with `/api/rooms/*` endpoints (to be implemented)

Both modes share the same horror theme and atmospheric design but have different game mechanics and state management.

## Development Status

### Completed
- ✅ MultiplayerGameClient component
- ✅ Character class selection UI
- ✅ Grid-based movement system
- ✅ Pumpkin tile interactions
- ✅ Collaborative story display
- ✅ Choice submission UI
- ✅ Type definitions (lib/gameTypes.ts)

### Pending
- ⏳ Backend API implementation (/api/rooms/*)
- ⏳ Room state management
- ⏳ Multi-player synchronization
- ⏳ AI integration for multiplayer narratives
- ⏳ Testing and debugging

## Usage Example

```typescript
// In a Next.js page
import MultiplayerGameClient from '@/components/MultiplayerGameClient';

export default function RoomPage({ params }: { params: { roomId: string } }) {
  return <MultiplayerGameClient roomId={params.roomId} />;
}
```

## Notes

- The component is client-side only (`'use client'` directive)
- Requires the `@/lib/gameTypes` module for type definitions
- Currently displays error messages if API endpoints are not available
- Designed for desktop and mobile with responsive grid sizing

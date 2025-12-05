# API Documentation

## Rate Limiting

All API endpoints are rate-limited to **30 requests per minute** per IP address. If you exceed this limit, you'll receive a `429 Too Many Requests` response with error code `RATE_LIMIT_EXCEEDED`.

The rate limit window is 60 seconds and resets automatically. Rate limit data is stored in-memory and cleaned up periodically.

## Endpoints

### POST /api/game/start

Start a new game session.

**Request:**
```json
{}
```

**Response:**
```json
{
  "sessionId": "uuid",
  "initialScene": {
    "narrative": "string",
    "location": "string",
    "threat": "string",
    "choices": [
      {
        "id": "uuid",
        "text": "string",
        "riskLevel": "low|medium|high"
      }
    ],
    "fearImpact": 10,
    "metadata": {
      "intensity": "low|medium|high|critical",
      "tags": ["string"],
      "canCheckpoint": true
    }
  }
}
```

### POST /api/game/action

Process a player's choice.

**Request:**
```json
{
  "sessionId": "uuid",
  "choiceId": "uuid",
  "currentScene": { /* Scene object */ }
}
```

**Response:**
```json
{
  "scene": { /* Scene object */ },
  "gameState": {
    "fearMeter": 45,
    "threatLevel": 5,
    "isAlive": true,
    "playerStats": {
      "health": 100,
      "sanity": 85,
      "courage": 50
    },
    "inventory": ["flashlight"],
    "checkpoints": [
      {
        "id": "uuid",
        "location": "string",
        "timestamp": "ISO date"
      }
    ]
  }
}
```

### POST /api/game/restart

Restart from checkpoint or new game.

**Request:**
```json
{
  "sessionId": "uuid",
  "checkpointId": "uuid" // optional
}
```

**Response:**
```json
{
  "sessionId": "uuid",
  "scene": { /* Scene object */ },
  "gameState": {
    "fearMeter": 45,
    "threatLevel": 5,
    "isAlive": true,
    "playerStats": {
      "health": 100,
      "sanity": 85,
      "courage": 50
    },
    "inventory": ["flashlight"],
    "checkpoints": [
      {
        "id": "uuid",
        "location": "string",
        "timestamp": "ISO date"
      }
    ]
  }
}
```

### GET /api/game/state/:sessionId

Get current game state.

**Response:**
```json
{
  "sessionId": "uuid",
  "fearMeter": 45,
  "threatLevel": 5,
  "isAlive": true,
  "playerStats": { /* PlayerStats */ },
  "inventory": ["string"],
  "currentLocation": "string",
  "checkpoints": [ /* Checkpoint[] */ ]
}
```

## Error Responses

All endpoints may return error responses:

```json
{
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": "Additional details"
}
```

### Error Codes

- `SESSION_NOT_FOUND` (404) - Session doesn't exist or expired (24-hour timeout)
- `INVALID_CHOICE` (400) - Choice ID not valid for current scene
- `INVALID_REQUEST` (400) - Missing required fields in request body (includes `missingField` in details)
- `CHECKPOINT_NOT_FOUND` (404) - Checkpoint doesn't exist for this session
- `MISSING_REQUIRED_ITEM` (400) - Required item not in player inventory
- `AI_SERVICE_ERROR` (503) - AI generation failed (includes error message in details)
- `RATE_LIMIT_EXCEEDED` (429) - Too many requests, try again later
- `INTERNAL_SERVER_ERROR` (500) - Unexpected server error

## Middleware Features

### Request Validation
All POST endpoints automatically validate required fields in the request body. Missing or null fields will return an `INVALID_REQUEST` error with details about which field is missing.

Example error response:
```json
{
  "error": "Missing required field: sessionId",
  "code": "INVALID_REQUEST",
  "details": {
    "missingField": "sessionId"
  }
}
```

### Error Handling
Centralized error handling provides consistent error responses across all endpoints with appropriate HTTP status codes and detailed error information for debugging.

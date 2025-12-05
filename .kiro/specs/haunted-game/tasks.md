# Implementation Plan – Haunted AI Game Master

- [x] 1. Set up shared types package





  - Create `packages/shared/types.ts` with all core interfaces: GameState, Scene, Choice, PlayerStats, Checkpoint, DeathResult, ErrorResponse
  - Export all types for use across frontend and backend
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 2.1, 2.2, 2.3, 3.1, 3.2, 3.3, 3.4, 3.5, 5.1, 5.2, 5.3, 5.4, 5.5_

- [x] 2. Implement game state management
  - [x] 2.1 Create GameStateStore class with in-memory Map storage
    - Implement get, set, delete, and cleanup methods
    - Add session expiry logic (24-hour timeout)
    - _Requirements: 1.1, 3.2_
  
  - [x] 2.2 Implement state initialization function
    - Create `createSession()` that generates unique session ID
    - Initialize GameState with starting location, zero fear meter, default player stats
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_
  
  - [x] 2.3 Implement checkpoint system
    - Create `createCheckpoint()` function to capture current state
    - Create `restoreCheckpoint()` function to restore saved state
    - _Requirements: 5.4, 5.5_

- [x] 3. Build game engine core logic
  - [x] 3.1 Implement fear meter management
    - Create `updateFearMeter()` with 0-100 bounds enforcement
    - Create `checkFearThreshold()` to detect threshold crossings (30, 60, 85)
    - Implement fear impact calculation based on scene events
    - _Requirements: 3.4, 3.5, 4.1, 4.2, 4.3, 4.4, 4.5_
  
  - [x] 3.2 Implement action processing
    - Create `processAction()` to validate choices and update state immutably
    - Integrate fear meter updates based on action outcomes
    - Update threat level based on action consequences
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_
  
  - [x] 3.3 Implement death handling
    - Create `handleDeath()` to generate death result with options
    - Provide restart from checkpoint and new game options
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_
  
  - [ ]* 3.4 Write unit tests for game engine
    - Test session creation, fear meter bounds, threshold detection
    - Test checkpoint save/restore, immutable state updates
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 3.2, 4.1, 4.2, 4.3, 5.4, 5.5_

- [x] 4. Implement AI service integration
  - [x] 4.1 Create AI service module with Google Gemini integration
    - Set up API client with error handling and retry logic
    - Implement exponential backoff for failed requests (max 3 attempts)
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_
  
  - [x] 4.2 Build scene generation with dynamic prompts
    - Create system prompt template incorporating fear meter, threat level, location
    - Adjust tone based on fear thresholds (atmospheric → urgent → desperate)
    - Ensure 2-3 choices per scene with progression guarantee
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 4.1, 4.2, 4.3, 4.4, 4.5, 6.1, 6.2, 6.3, 6.4, 6.5_
  
  - [x] 4.3 Implement content safety filtering
    - Add PG-13 content validation layer
    - Filter out explicit gore and sexual content
    - Ensure psychological horror focus
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_
  
  - [x] 4.4 Add soft-lock prevention validation
    - Create `validateSceneProgression()` to ensure viable choices
    - Create `ensureProgression()` to add safe choice if needed
    - Verify at least one low/medium risk choice exists
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_
  
  - [ ]* 4.5 Write integration tests for AI service
    - Test scene generation with various fear levels
    - Test content filtering and soft-lock prevention
    - Test error handling and fallback scenarios
    - _Requirements: 2.1, 2.2, 2.3, 4.1, 4.2, 6.1, 6.2, 7.1, 7.2, 7.3_

- [x] 5. Create API endpoints





  - [x] 5.1 Implement POST /api/game/start endpoint

    - Call createSession() to initialize game state
    - Generate initial scene using AI service
    - Return sessionId and initialScene
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 2.1, 2.2, 2.3_
  
  - [x] 5.2 Implement POST /api/game/action endpoint

    - Validate sessionId and choiceId
    - Call processAction() to update state
    - Generate next scene based on new state
    - Return scene and sanitized game state
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 4.1, 4.2, 4.3, 4.4, 4.5_
  
  - [x] 5.3 Implement POST /api/game/restart endpoint

    - Handle checkpoint restoration or new session creation
    - Generate appropriate scene for restart point
    - Return sessionId and scene
    - _Requirements: 5.2, 5.3, 5.4, 5.5_
  
  - [x] 5.4 Implement GET /api/game/state/:sessionId endpoint

    - Retrieve and sanitize game state for client
    - Return current state or 404 if session not found
    - _Requirements: 1.1, 3.2_
  
  - [x] 5.5 Add error handling middleware
    - Implement standardized ErrorResponse format
    - Handle SESSION_NOT_FOUND, INVALID_CHOICE, AI_SERVICE_ERROR codes
    - Add request validation and rate limiting
    - _Requirements: 3.1, 6.1, 6.2, 6.3, 6.4, 6.5_
  
  - [ ]* 5.6 Write API endpoint tests
    - Test all endpoints with valid and invalid inputs
    - Test error responses and edge cases
    - Test session lifecycle (create, action, restart)
    - _Requirements: 1.1, 3.1, 3.2, 5.2, 5.3, 5.4, 5.5_

- [x] 6. Build frontend game interface





  - [x] 6.1 Create GameInterface component

    - Set up chat-style layout with dark theme and Tailwind
    - Integrate scene display, choice buttons, and fear meter
    - Handle loading states during AI generation
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_
  

  - [x] 6.2 Create SceneDisplay component

    - Render narrative text with typewriter effect
    - Highlight location and threat elements
    - Display choices as interactive cards with risk indicators
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_
  


  - [x] 6.3 Create FearMeter component

    - Build visual progress indicator with color transitions (green → red)
    - Add subtle pulse animation at high fear levels
    - Keep design atmospheric and minimal
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_
  



  - [x] 6.4 Create DeathScreen component

    - Display cinematic death description
    - Show "Restart from Checkpoint" and "New Game" buttons
    - Handle restart API calls
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_


  
  - [x] 6.5 Implement game state management on frontend

    - Create React hooks for game session management
    - Handle API calls to /api/game/* endpoints
    - Manage loading, error, and success states
    - _Requirements: 1.1, 3.1, 3.2, 3.3, 3.4, 3.5_

- [x] 7. Wire everything together and polish






  - [x] 7.1 Connect frontend to backend APIs

    - Integrate all API endpoints with frontend components
    - Test complete user flow from start to death to restart
    - Verify state persistence across actions
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 2.1, 2.2, 2.3, 3.1, 3.2, 3.3, 3.4, 3.5, 4.1, 4.2, 4.3, 4.4, 4.5, 5.1, 5.2, 5.3, 5.4, 5.5, 6.1, 6.2, 6.3, 6.4, 6.5, 7.1, 7.2, 7.3, 7.4, 7.5_
  

  - [x] 7.2 Add error handling and user feedback

    - Display error messages for failed API calls
    - Add retry mechanisms for transient failures
    - Show loading indicators during AI generation
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_
  

  - [x] 7.3 Implement session cleanup and optimization

    - Add automatic cleanup of expired sessions
    - Optimize state updates for performance
    - Add request debouncing on frontend
    - _Requirements: 1.1, 3.2_
  
  - [ ]* 7.4 Perform end-to-end testing
    - Test complete game sessions with various paths
    - Verify fear escalation and death mechanics
    - Test checkpoint save/restore functionality
    - Validate content stays PG-13 throughout
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 2.1, 2.2, 2.3, 2.4, 2.5, 3.1, 3.2, 3.3, 3.4, 3.5, 4.1, 4.2, 4.3, 4.4, 4.5, 5.1, 5.2, 5.3, 5.4, 5.5, 6.1, 6.2, 6.3, 6.4, 6.5, 7.1, 7.2, 7.3, 7.4, 7.5_

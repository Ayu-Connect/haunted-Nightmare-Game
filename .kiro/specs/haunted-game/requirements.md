# Requirements Document – Haunted AI Game Master

## Introduction

The Haunted AI Game Master is a web-based multiplayer horror story game where an AI acts as the game master, narrating atmospheric scenes, spawning enemies, and generating puzzles. The game creates a branching narrative experience with player choices affecting outcomes, fear levels, and survival. Built for the Kiroween hackathon "Costume Contest", the system delivers psychological horror in a chat-style interface.

## Glossary

- **Game Master System**: The AI-driven component that generates narrative content, manages game state, and responds to player actions
- **Game State**: The persistent data structure containing session information, player stats, location, fear meter, and threat level
- **Fear Meter**: A numeric value (0-100) tracking player's accumulated fear that influences narrative intensity and outcomes
- **Threat Level**: A measure of immediate danger in the current scene
- **Session**: A single playthrough instance with unique identifier and associated game state
- **Scene**: A narrative moment containing location description, threat/mystery, and player choices
- **Checkpoint**: A saved game state that players can restart from after death
- **Fatal Outcome**: A game-ending event resulting in player character death

## Requirements

### Requirement 1

**User Story:** As a player, I want to start a new horror game session, so that I can begin my unique horror experience

#### Acceptance Criteria

1. WHEN a player initiates a new game session, THE Game Master System SHALL create a Game State with a unique session identifier
2. WHEN a player initiates a new game session, THE Game Master System SHALL initialize the Game State with a starting location description
3. WHEN a player initiates a new game session, THE Game Master System SHALL set the Fear Meter to zero
4. WHEN a player initiates a new game session, THE Game Master System SHALL initialize player statistics with default values
5. WHEN a player initiates a new game session, THE Game Master System SHALL set the Threat Level to an initial baseline value

### Requirement 2

**User Story:** As a player, I want to receive atmospheric scene descriptions, so that I feel immersed in the horror experience

#### Acceptance Criteria

1. WHEN the Game Master System generates a Scene, THE Game Master System SHALL include the current location description
2. WHEN the Game Master System generates a Scene, THE Game Master System SHALL include an immediate threat or mystery element
3. WHEN the Game Master System generates a Scene, THE Game Master System SHALL provide between two and three clear action choices for the player
4. WHEN the Game Master System generates narrative text, THE Game Master System SHALL use second-person perspective addressing the player as "you"
5. WHEN the Game Master System generates narrative text, THE Game Master System SHALL maintain atmospheric psychological horror tone without humor

### Requirement 3

**User Story:** As a player, I want my choices to affect the game state, so that my decisions matter in the story

#### Acceptance Criteria

1. WHEN a player selects an action choice, THE Game Master System SHALL validate the action against available options
2. WHEN a player selects a valid action, THE Game Master System SHALL update the Game State immutably with new values
3. WHEN a player selects a valid action, THE Game Master System SHALL generate a new Scene reflecting the consequences
4. WHEN a player selects a valid action, THE Game Master System SHALL adjust the Fear Meter based on the action outcome
5. WHEN a player selects a valid action, THE Game Master System SHALL update the Threat Level based on the action outcome

### Requirement 4

**User Story:** As a player, I want the fear level to escalate as I progress, so that the horror experience intensifies over time

#### Acceptance Criteria

1. WHEN the Fear Meter crosses a predefined critical threshold, THE Game Master System SHALL increase the intensity of scare elements in generated Scenes
2. WHEN the Fear Meter crosses a predefined critical threshold, THE Game Master System SHALL adjust narrative tone to convey greater urgency
3. WHEN the Fear Meter crosses a predefined critical threshold, THE Game Master System SHALL increase the probability of Fatal Outcomes
4. WHEN the Fear Meter increases, THE Game Master System SHALL reflect the change in subsequent Scene generation
5. WHEN the Fear Meter reaches maximum value, THE Game Master System SHALL maintain peak horror intensity in all generated content

### Requirement 5

**User Story:** As a player, I want to experience consequences when I die, so that survival feels meaningful

#### Acceptance Criteria

1. WHEN a Fatal Outcome occurs, THE Game Master System SHALL generate a cinematic death description in atmospheric horror style
2. WHEN a Fatal Outcome occurs, THE Game Master System SHALL present the player with an option to restart from the last Checkpoint
3. WHEN a Fatal Outcome occurs, THE Game Master System SHALL present the player with an option to begin a new Session
4. WHEN a player chooses to restart from a Checkpoint, THE Game Master System SHALL restore the Game State to the saved Checkpoint state
5. WHEN a player chooses to begin a new Session after death, THE Game Master System SHALL create a fresh Game State with a new unique session identifier

### Requirement 6

**User Story:** As a player, I want to always have a way forward, so that I never get stuck in an unwinnable situation

#### Acceptance Criteria

1. THE Game Master System SHALL ensure every generated Scene includes at least two actionable choices
2. WHEN the Game Master System evaluates player options, THE Game Master System SHALL guarantee at least one choice leads to progression
3. IF a player action would result in a soft-lock state, THEN THE Game Master System SHALL modify the outcome to provide an alternative path forward
4. WHEN generating Scene choices, THE Game Master System SHALL avoid creating dead-end scenarios with no valid progression
5. WHEN a player is in a difficult situation, THE Game Master System SHALL include at least one choice that offers a potential escape or resolution

### Requirement 7

**User Story:** As a player, I want the game to maintain appropriate content boundaries, so that the horror remains engaging without being gratuitous

#### Acceptance Criteria

1. THE Game Master System SHALL generate narrative content that adheres to PG-13 content guidelines
2. WHEN generating death descriptions or violent scenes, THE Game Master System SHALL avoid explicit gore descriptions
3. WHEN generating narrative content, THE Game Master System SHALL exclude sexual content
4. WHEN generating horror elements, THE Game Master System SHALL focus on psychological tension and atmospheric dread
5. THE Game Master System SHALL maintain horror effectiveness through implication and suggestion rather than explicit description

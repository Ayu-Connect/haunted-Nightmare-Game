export interface GameState {
  sessionId: string;
  playerId: string;
  currentLocation: string;
  locationHistory: string[];
  fearMeter: number;
  threatLevel: number;
  playerStats: PlayerStats;
  inventory: string[];
  checkpoints: Checkpoint[];
  isAlive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PlayerStats {
  health: number;
  sanity: number;
  courage: number;
}

export interface Checkpoint {
  id: string;
  state: Partial<GameState>;
  timestamp: Date;
  location: string;
}

export interface Scene {
  narrative: string;
  location: string;
  threat: string;
  choices: Choice[];
  fearImpact: number;
  metadata: SceneMetadata;
}

export interface Choice {
  id: string;
  text: string;
  riskLevel: 'low' | 'medium' | 'high';
  requiresItem?: string;
}

export interface SceneMetadata {
  intensity: 'low' | 'medium' | 'high' | 'critical';
  tags: string[];
  canCheckpoint: boolean;
}

export interface DeathResult {
  narrative: string;
  cause: string;
  options: {
    restartFromCheckpoint: boolean;
    checkpointId?: string;
    newGame: boolean;
  };
}

export interface ErrorResponse {
  error: string;
  code: string;
  details?: any;
}

export interface AIPromptContext {
  systemPrompt: string;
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

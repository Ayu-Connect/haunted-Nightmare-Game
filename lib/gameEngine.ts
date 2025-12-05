import { v4 as uuidv4 } from 'uuid';
import { GameState, Checkpoint, DeathResult, Scene } from '@/types';
import { gameStateStore } from './gameStateStore';
import { generateScene } from './aiService';

const STARTING_LOCATION = "You stand before an abandoned Victorian mansion, its windows dark and lifeless. A cold wind whispers through the overgrown garden.";

export function createSession(playerId: string): GameState {
  const sessionId = uuidv4();
  const now = new Date();

  const initialState: GameState = {
    sessionId,
    playerId,
    currentLocation: STARTING_LOCATION,
    locationHistory: [STARTING_LOCATION],
    fearMeter: 0,
    threatLevel: 1,
    playerStats: {
      health: 100,
      sanity: 100,
      courage: 50,
    },
    inventory: [],
    checkpoints: [],
    isAlive: true,
    createdAt: now,
    updatedAt: now,
  };

  gameStateStore.set(sessionId, initialState);
  return initialState;
}

export async function processAction(
  sessionId: string,
  choiceId: string,
  currentScene: Scene
): Promise<{ state: GameState; scene: Scene }> {
  const state = gameStateStore.get(sessionId);
  if (!state) {
    throw new Error('SESSION_NOT_FOUND');
  }

  const choice = currentScene.choices.find(c => c.id === choiceId);
  if (!choice) {
    throw new Error('INVALID_CHOICE');
  }

  if (choice.requiresItem && !state.inventory.includes(choice.requiresItem)) {
    throw new Error('MISSING_REQUIRED_ITEM');
  }

  const fearDelta = calculateFearDelta(choice.riskLevel, currentScene.fearImpact);
  const newFearMeter = updateFearMeter(state.fearMeter, fearDelta, state.threatLevel);
  const crossedThreshold = checkFearThreshold(state.fearMeter, newFearMeter);

  const threatDelta = choice.riskLevel === 'high' ? 1 : choice.riskLevel === 'low' ? -1 : 0;
  const newThreatLevel = Math.max(0, Math.min(10, state.threatLevel + threatDelta));

  const shouldCheckpoint = currentScene.metadata.canCheckpoint && 
                          state.checkpoints.length < 5 &&
                          Math.random() > 0.7;

  const updatedState: GameState = {
    ...state,
    fearMeter: newFearMeter,
    threatLevel: newThreatLevel,
    updatedAt: new Date(),
  };

  if (shouldCheckpoint) {
    const checkpoint = createCheckpoint(updatedState);
    updatedState.checkpoints = [...updatedState.checkpoints, checkpoint];
  }

  const shouldDie = Math.random() < calculateDeathProbability(newFearMeter, newThreatLevel, choice.riskLevel);
  
  if (shouldDie) {
    updatedState.isAlive = false;
    gameStateStore.set(sessionId, updatedState);
    
    const deathScene = await generateDeathScene(updatedState, choice.text);
    return { state: updatedState, scene: deathScene };
  }

  gameStateStore.set(sessionId, updatedState);

  const nextScene = await generateScene(updatedState, choice.text, crossedThreshold);
  
  updatedState.currentLocation = nextScene.location;
  updatedState.locationHistory = [...updatedState.locationHistory, nextScene.location];
  gameStateStore.set(sessionId, updatedState);

  return { state: updatedState, scene: nextScene };
}

export function updateFearMeter(currentFear: number, delta: number, threatLevel: number): number {
  const threatMultiplier = 1 + (threatLevel / 20);
  const newFear = currentFear + (delta * threatMultiplier);
  return Math.max(0, Math.min(100, newFear));
}

export function checkFearThreshold(oldFear: number, newFear: number): boolean {
  const thresholds = [30, 60, 85];
  return thresholds.some(threshold => oldFear < threshold && newFear >= threshold);
}

export function createCheckpoint(state: GameState): Checkpoint {
  return {
    id: uuidv4(),
    state: {
      currentLocation: state.currentLocation,
      fearMeter: state.fearMeter,
      threatLevel: state.threatLevel,
      playerStats: { ...state.playerStats },
      inventory: [...state.inventory],
    },
    timestamp: new Date(),
    location: state.currentLocation,
  };
}

export function restoreCheckpoint(sessionId: string, checkpointId: string): GameState {
  const state = gameStateStore.get(sessionId);
  if (!state) {
    throw new Error('SESSION_NOT_FOUND');
  }

  const checkpoint = state.checkpoints.find(cp => cp.id === checkpointId);
  if (!checkpoint) {
    throw new Error('CHECKPOINT_NOT_FOUND');
  }

  const restoredState: GameState = {
    ...state,
    ...checkpoint.state,
    isAlive: true,
    updatedAt: new Date(),
  };

  gameStateStore.set(sessionId, restoredState);
  return restoredState;
}

export function handleDeath(state: GameState, cause: string): DeathResult {
  const hasCheckpoints = state.checkpoints.length > 0;
  const lastCheckpoint = hasCheckpoints ? state.checkpoints[state.checkpoints.length - 1] : null;

  return {
    narrative: `Your vision fades to black as ${cause}. The darkness is absolute, final. Your journey ends here... or does it?`,
    cause,
    options: {
      restartFromCheckpoint: hasCheckpoints,
      checkpointId: lastCheckpoint?.id,
      newGame: true,
    },
  };
}

function calculateFearDelta(riskLevel: 'low' | 'medium' | 'high', sceneFearImpact: number): number {
  const riskMultipliers = { low: 0.5, medium: 1, high: 1.5 };
  return sceneFearImpact * riskMultipliers[riskLevel];
}

function calculateDeathProbability(fearMeter: number, threatLevel: number, riskLevel: string): number {
  if (riskLevel !== 'high') return 0;
  
  const baseProbability = 0.1;
  const fearBonus = fearMeter > 85 ? 0.3 : fearMeter > 60 ? 0.15 : 0;
  const threatBonus = threatLevel / 50;
  
  return Math.min(0.6, baseProbability + fearBonus + threatBonus);
}

async function generateDeathScene(state: GameState, lastAction: string): Promise<Scene> {
  return {
    narrative: `The ${lastAction} proves fatal. Darkness closes in around you as your strength fades. Your last thoughts are of the horrors you've witnessed in this cursed place.`,
    location: state.currentLocation,
    threat: "Death",
    choices: [],
    fearImpact: 0,
    metadata: {
      intensity: 'critical',
      tags: ['death'],
      canCheckpoint: false,
    },
  };
}

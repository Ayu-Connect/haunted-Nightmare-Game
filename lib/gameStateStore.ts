import { GameState } from '@/types';

class GameStateStore {
  private states: Map<string, GameState>;
  private readonly SESSION_EXPIRY_MS = 24 * 60 * 60 * 1000; // 24 hours

  constructor() {
    this.states = new Map();
  }

  get(sessionId: string): GameState | null {
    const state = this.states.get(sessionId);
    if (!state) return null;

    const now = new Date();
    const createdAt = new Date(state.createdAt);
    if (now.getTime() - createdAt.getTime() > this.SESSION_EXPIRY_MS) {
      this.delete(sessionId);
      return null;
    }

    return state;
  }

  set(sessionId: string, state: GameState): void {
    this.states.set(sessionId, state);
  }

  delete(sessionId: string): void {
    this.states.delete(sessionId);
  }

  cleanup(): void {
    const now = new Date();
    for (const [sessionId, state] of this.states.entries()) {
      const createdAt = new Date(state.createdAt);
      if (now.getTime() - createdAt.getTime() > this.SESSION_EXPIRY_MS) {
        this.delete(sessionId);
      }
    }
  }
}

export const gameStateStore = new GameStateStore();

// Run cleanup every hour
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    gameStateStore.cleanup();
  }, 60 * 60 * 1000); // 1 hour
}

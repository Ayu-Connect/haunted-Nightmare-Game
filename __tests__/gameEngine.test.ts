import { createSession, updateFearMeter, checkFearThreshold, createCheckpoint } from '@/lib/gameEngine';

describe('Game Engine', () => {
    describe('createSession', () => {
        it('should create a valid initial game state', () => {
            const playerId = 'test-player-123';
            const state = createSession(playerId);

            expect(state.sessionId).toBeDefined();
            expect(state.playerId).toBe(playerId);
            expect(state.fearMeter).toBe(0);
            expect(state.threatLevel).toBe(1);
            expect(state.isAlive).toBe(true);
            expect(state.playerStats.health).toBe(100);
            expect(state.playerStats.sanity).toBe(100);
            expect(state.checkpoints).toEqual([]);
        });
    });

    describe('updateFearMeter', () => {
        it('should update fear meter within bounds', () => {
            expect(updateFearMeter(50, 10, 5)).toBeGreaterThan(50);
            expect(updateFearMeter(50, 10, 5)).toBeLessThanOrEqual(100);
        });

        it('should not exceed 100', () => {
            expect(updateFearMeter(95, 20, 5)).toBe(100);
        });

        it('should not go below 0', () => {
            expect(updateFearMeter(5, -20, 1)).toBe(0);
        });

        it('should apply threat multiplier', () => {
            const lowThreat = updateFearMeter(50, 10, 2);
            const highThreat = updateFearMeter(50, 10, 8);
            expect(highThreat).toBeGreaterThan(lowThreat);
        });
    });

    describe('checkFearThreshold', () => {
        it('should detect threshold crossing at 30', () => {
            expect(checkFearThreshold(25, 35)).toBe(true);
        });

        it('should detect threshold crossing at 60', () => {
            expect(checkFearThreshold(55, 65)).toBe(true);
        });

        it('should detect threshold crossing at 85', () => {
            expect(checkFearThreshold(80, 90)).toBe(true);
        });

        it('should not detect when no threshold crossed', () => {
            expect(checkFearThreshold(40, 50)).toBe(false);
        });
    });

    describe('createCheckpoint', () => {
        it('should create a valid checkpoint', () => {
            const state = createSession('test-player');
            const checkpoint = createCheckpoint(state);

            expect(checkpoint.id).toBeDefined();
            expect(checkpoint.location).toBe(state.currentLocation);
            expect(checkpoint.timestamp).toBeInstanceOf(Date);
            expect(checkpoint.state.fearMeter).toBe(state.fearMeter);
        });
    });
});

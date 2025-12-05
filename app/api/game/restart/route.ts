import { NextRequest, NextResponse } from 'next/server';
import { createSession, restoreCheckpoint } from '@/lib/gameEngine';
import { generateScene } from '@/lib/aiService';
import { v4 as uuidv4 } from 'uuid';
import { checkRateLimit, handleError } from '@/lib/apiMiddleware';

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitError = checkRateLimit(request);
    if (rateLimitError) {
      return rateLimitError;
    }

    const body = await request.json();
    const { sessionId, checkpointId } = body;

    let gameState;
    let actionText;

    if (checkpointId && sessionId) {
      gameState = restoreCheckpoint(sessionId, checkpointId);
      actionText = "You awaken from the nightmare, back at a familiar place";
    } else {
      const playerId = uuidv4();
      gameState = createSession(playerId);
      actionText = "You approach the mansion once more";
    }

    const scene = await generateScene(gameState, actionText, false);

    return NextResponse.json({
      sessionId: gameState.sessionId,
      scene,
      gameState: {
        fearMeter: gameState.fearMeter,
        threatLevel: gameState.threatLevel,
        isAlive: gameState.isAlive,
        playerStats: gameState.playerStats,
        inventory: gameState.inventory,
        checkpoints: gameState.checkpoints.map(cp => ({
          id: cp.id,
          location: cp.location,
          timestamp: cp.timestamp,
        })),
      },
    });
  } catch (error) {
    return handleError(error);
  }
}

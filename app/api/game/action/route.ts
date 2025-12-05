import { NextRequest, NextResponse } from 'next/server';
import { processAction } from '@/lib/gameEngine';
import { gameStateStore } from '@/lib/gameStateStore';
import { checkRateLimit, validateRequestBody, handleError } from '@/lib/apiMiddleware';

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitError = checkRateLimit(request);
    if (rateLimitError) {
      return rateLimitError;
    }

    const body = await request.json();
    
    // Request validation
    const validation = validateRequestBody(body, ['sessionId', 'choiceId', 'currentScene']);
    if (!validation.valid) {
      return validation.error!;
    }

    const { sessionId, choiceId, currentScene } = body;

    const state = gameStateStore.get(sessionId);
    if (!state) {
      throw new Error('SESSION_NOT_FOUND');
    }

    const result = await processAction(sessionId, choiceId, currentScene);

    return NextResponse.json({
      scene: result.scene,
      gameState: {
        fearMeter: result.state.fearMeter,
        threatLevel: result.state.threatLevel,
        isAlive: result.state.isAlive,
        playerStats: result.state.playerStats,
        inventory: result.state.inventory,
        checkpoints: result.state.checkpoints.map(cp => ({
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

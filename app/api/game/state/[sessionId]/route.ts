import { NextRequest, NextResponse } from 'next/server';
import { gameStateStore } from '@/lib/gameStateStore';
import { checkRateLimit, handleError } from '@/lib/apiMiddleware';

export async function GET(
  request: NextRequest,
  { params }: { params: { sessionId: string } }
) {
  try {
    // Rate limiting
    const rateLimitError = checkRateLimit(request);
    if (rateLimitError) {
      return rateLimitError;
    }

    const { sessionId } = params;
    const state = gameStateStore.get(sessionId);

    if (!state) {
      throw new Error('SESSION_NOT_FOUND');
    }

    return NextResponse.json({
      sessionId: state.sessionId,
      fearMeter: state.fearMeter,
      threatLevel: state.threatLevel,
      isAlive: state.isAlive,
      playerStats: state.playerStats,
      inventory: state.inventory,
      currentLocation: state.currentLocation,
      checkpoints: state.checkpoints.map(cp => ({
        id: cp.id,
        location: cp.location,
        timestamp: cp.timestamp,
      })),
    });
  } catch (error) {
    return handleError(error);
  }
}

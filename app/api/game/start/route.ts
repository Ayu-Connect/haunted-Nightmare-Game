import { NextRequest, NextResponse } from 'next/server';
import { createSession } from '@/lib/gameEngine';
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

    const playerId = uuidv4();
    const gameState = createSession(playerId);

    const initialScene = await generateScene(
      gameState,
      "You approach the mansion",
      false
    );

    return NextResponse.json({
      sessionId: gameState.sessionId,
      initialScene,
    });
  } catch (error) {
    return handleError(error);
  }
}

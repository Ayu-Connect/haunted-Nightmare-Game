import { NextRequest, NextResponse } from 'next/server';
import { ErrorResponse } from '@/types';

// Rate limiting store
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW = 60000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 30;

export function createErrorResponse(
  error: string,
  code: string,
  status: number,
  details?: any
): NextResponse<ErrorResponse> {
  return NextResponse.json(
    {
      error,
      code,
      details,
    },
    { status }
  );
}

export function checkRateLimit(request: NextRequest): NextResponse<ErrorResponse> | null {
  const ip = request.headers.get('x-forwarded-for') || 
             request.headers.get('x-real-ip') || 
             'unknown';
  
  const now = Date.now();
  const clientData = rateLimitStore.get(ip);

  if (!clientData || now > clientData.resetTime) {
    rateLimitStore.set(ip, {
      count: 1,
      resetTime: now + RATE_LIMIT_WINDOW,
    });
    return null;
  }

  if (clientData.count >= MAX_REQUESTS_PER_WINDOW) {
    return createErrorResponse(
      'Too many requests. Please try again later.',
      'RATE_LIMIT_EXCEEDED',
      429
    );
  }

  clientData.count++;
  return null;
}

export function validateRequestBody(
  body: any,
  requiredFields: string[]
): { valid: boolean; error?: NextResponse<ErrorResponse> } {
  for (const field of requiredFields) {
    if (!(field in body) || body[field] === undefined || body[field] === null) {
      return {
        valid: false,
        error: createErrorResponse(
          `Missing required field: ${field}`,
          'INVALID_REQUEST',
          400,
          { missingField: field }
        ),
      };
    }
  }
  return { valid: true };
}

export function handleError(error: unknown): NextResponse<ErrorResponse> {
  console.error('API Error:', error);

  if (error instanceof Error) {
    switch (error.message) {
      case 'SESSION_NOT_FOUND':
        return createErrorResponse(
          'Session not found or expired',
          'SESSION_NOT_FOUND',
          404
        );
      case 'INVALID_CHOICE':
        return createErrorResponse(
          'Invalid choice selected',
          'INVALID_CHOICE',
          400
        );
      case 'CHECKPOINT_NOT_FOUND':
        return createErrorResponse(
          'Checkpoint not found',
          'CHECKPOINT_NOT_FOUND',
          404
        );
      case 'MISSING_REQUIRED_ITEM':
        return createErrorResponse(
          'Required item not in inventory',
          'MISSING_REQUIRED_ITEM',
          400
        );
      default:
        if (error.message.includes('AI') || error.message.includes('generate')) {
          return createErrorResponse(
            'AI service temporarily unavailable',
            'AI_SERVICE_ERROR',
            503,
            { message: error.message }
          );
        }
    }
  }

  return createErrorResponse(
    'An unexpected error occurred',
    'INTERNAL_SERVER_ERROR',
    500,
    { message: error instanceof Error ? error.message : 'Unknown error' }
  );
}

// Cleanup old rate limit entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [ip, data] of rateLimitStore.entries()) {
    if (now > data.resetTime) {
      rateLimitStore.delete(ip);
    }
  }
}, RATE_LIMIT_WINDOW);

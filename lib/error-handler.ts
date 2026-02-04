import { NextResponse } from 'next/server';
import { z } from 'zod';

/**
 * Custom application error class
 */
export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 500,
    public isOperational: boolean = true
  ) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Handle API errors consistently
 */
export function handleApiError(error: unknown): NextResponse {
  // Handle custom AppError
  if (error instanceof AppError) {
    return NextResponse.json(
      { 
        error: error.message,
        code: error.statusCode 
      },
      { status: error.statusCode }
    );
  }

  // Handle Zod validation errors
  if (error instanceof z.ZodError) {
    return NextResponse.json(
      { 
        error: error.errors[0].message,
        details: error.errors 
      },
      { status: 400 }
    );
  }

  // Handle Prisma errors
  if (error && typeof error === 'object' && 'code' in error) {
    const prismaError = error as any;
    
    if (prismaError.code === 'P2002') {
      return NextResponse.json(
        { error: 'هذا السجل موجود بالفعل' },
        { status: 409 }
      );
    }
    
    if (prismaError.code === 'P2025') {
      return NextResponse.json(
        { error: 'السجل غير موجود' },
        { status: 404 }
      );
    }
  }

  // Log unexpected errors
  console.error('Unexpected error:', error);

  // Return generic error in production
  return NextResponse.json(
    { 
      error: process.env.NODE_ENV === 'development' 
        ? (error instanceof Error ? error.message : 'حدث خطأ غير متوقع')
        : 'حدث خطأ في الخادم. يرجى المحاولة لاحقاً'
    },
    { status: 500 }
  );
}

/**
 * Async error wrapper for API routes
 */
export function asyncHandler(
  handler: (req: Request) => Promise<NextResponse>
) {
  return async (req: Request): Promise<NextResponse> => {
    try {
      return await handler(req);
    } catch (error) {
      return handleApiError(error);
    }
  };
}


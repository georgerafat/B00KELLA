import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from './auth';
import { rateLimit } from './rate-limit';
import { applySecurityHeaders } from './security';
import { AppError } from './error-handler';
import { logger } from './logger';

/**
 * Get client IP address
 */
function getClientIP(request: NextRequest): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0] ||
    request.headers.get('x-real-ip') ||
    'unknown'
  );
}

/**
 * Middleware to require authentication
 */
export function withAuth(
  handler: (req: NextRequest, userId: string, userRole: string) => Promise<NextResponse>
) {
  return async (req: NextRequest): Promise<NextResponse> => {
    try {
      const session = await getServerSession(authOptions);
      
      if (!session || !session.user) {
        throw new AppError('يجب تسجيل الدخول أولاً', 401);
      }

      const userId = (session.user as any).id;
      const userRole = (session.user as any).role || 'USER';

      const response = await handler(req, userId, userRole);
      return applySecurityHeaders(response);
    } catch (error) {
      logger.error('Auth middleware error', {
        ip: getClientIP(req),
        userAgent: req.headers.get('user-agent'),
      });
      throw error;
    }
  };
}

/**
 * Middleware to require admin role
 */
export function withAdmin(
  handler: (req: NextRequest, userId: string) => Promise<NextResponse>
) {
  return withAuth(async (req, userId, userRole) => {
    if (userRole !== 'ADMIN' && userRole !== 'SUPERADMIN') {
      throw new AppError('غير مصرح - يجب أن تكون أدمن', 403);
    }

    return handler(req, userId);
  });
}

/**
 * Middleware with rate limiting
 */
export function withRateLimit(
  handler: (req: NextRequest) => Promise<NextResponse>
) {
  return async (req: NextRequest): Promise<NextResponse> => {
    const ip = getClientIP(req);
    const { success } = await rateLimit.limit(ip);

    if (!success) {
      logger.warn('Rate limit exceeded', { ip });
      return NextResponse.json(
        { error: 'تم تجاوز الحد المسموح. يرجى المحاولة لاحقاً' },
        { status: 429 }
      );
    }

    const response = await handler(req);
    return applySecurityHeaders(response);
  };
}

/**
 * Combined middleware: Auth + Rate Limit
 */
export function withAuthAndRateLimit(
  handler: (req: NextRequest, userId: string, userRole: string) => Promise<NextResponse>
) {
  return withRateLimit(withAuth(handler));
}

/**
 * Combined middleware: Admin + Rate Limit
 */
export function withAdminAndRateLimit(
  handler: (req: NextRequest, userId: string) => Promise<NextResponse>
) {
  return withRateLimit(withAdmin(handler));
}


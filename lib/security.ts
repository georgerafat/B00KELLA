/**
 * Security utilities for API routes
 */

import {
  NextRequest,
  NextResponse,
} from 'next/server';

import { rateLimit } from './rate-limit';
import { sanitizeInput } from './sanitize';

/**
 * Security headers middleware
 */
export function securityHeaders() {
  return {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  };
}

/**
 * Apply security headers to response
 */
export function applySecurityHeaders(response: NextResponse): NextResponse {
  const headers = securityHeaders();
  Object.entries(headers).forEach(([key, value]) => {
    response.headers.set(key, value);
  });
  return response;
}

/**
 * Sanitize request body
 */
export function sanitizeBody(body: any): any {
  if (typeof body === 'string') {
    return sanitizeInput(body);
  }
  if (Array.isArray(body)) {
    return body.map(sanitizeBody);
  }
  if (body && typeof body === 'object') {
    const sanitized: any = {};
    for (const [key, value] of Object.entries(body)) {
      if (typeof value === 'string') {
        sanitized[key] = sanitizeInput(value);
      } else if (Array.isArray(value)) {
        sanitized[key] = value.map(sanitizeBody);
      } else if (value && typeof value === 'object') {
        sanitized[key] = sanitizeBody(value);
      } else {
        sanitized[key] = value;
      }
    }
    return sanitized;
  }
  return body;
}

/**
 * Rate limit wrapper for API routes
 */
export async function withRateLimit(
  request: NextRequest,
  handler: (request: NextRequest) => Promise<NextResponse>
): Promise<NextResponse> {
  const ip = request.headers.get('x-forwarded-for') || 
    request.headers.get('x-real-ip') || 
    'unknown';

  const { success } = await rateLimit.limit(ip);

  if (!success) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      { status: 429, headers: securityHeaders() }
    );
  }

  const response = await handler(request);
  return applySecurityHeaders(response);
}


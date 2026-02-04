import { prisma } from './prisma';

export enum LogLevel {
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
}

interface LogMetadata {
  userId?: string;
  action?: string;
  ip?: string;
  userAgent?: string;
  [key: string]: any;
}

/**
 * Log to database and console
 */
export async function log(
  level: LogLevel,
  message: string,
  metadata?: LogMetadata
) {
  try {
    // Log to database
    await prisma.log.create({
      data: {
        level,
        message,
        userId: metadata?.userId,
        action: metadata?.action,
        ip: metadata?.ip,
        userAgent: metadata?.userAgent,
        metadata: metadata ? JSON.stringify(metadata) : null,
      },
    });

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      const logMethod = level.toLowerCase() as 'info' | 'warn' | 'error';
      console[logMethod](`[${level}] ${message}`, metadata || '');
    }
  } catch (error) {
    // Fallback to console if database logging fails
    console.error('Failed to log to database:', error);
    console[level.toLowerCase() as 'info' | 'warn' | 'error'](message, metadata);
  }
}

/**
 * Convenience methods
 */
export const logger = {
  info: (message: string, metadata?: LogMetadata) => 
    log(LogLevel.INFO, message, metadata),
  
  warn: (message: string, metadata?: LogMetadata) => 
    log(LogLevel.WARN, message, metadata),
  
  error: (message: string, metadata?: LogMetadata) => 
    log(LogLevel.ERROR, message, metadata),
};


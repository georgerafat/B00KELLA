import { prisma } from '../config/db.js';

export const activityLogger = async(req, res, next) => {
    res.on('finish', async() => {
        try {
            const action = `${req.method} ${req.originalUrl}`;

            // Only log in development or for important actions
            if (process.env.NODE_ENV === 'development' || req.method !== 'GET') {
                await prisma.log.create({
                    data: {
                        level: res.statusCode >= 500 ? 'ERROR' : res.statusCode >= 400 ? 'WARN' : 'INFO',
                        message: action,
                        userId: req.user ? .id,
                        action: action,
                        metadata: {
                            statusCode: res.statusCode,
                            method: req.method,
                            path: req.originalUrl,
                        },
                        ip: req.ip || req.connection ? .remoteAddress,
                        userAgent: req.headers['user-agent'],
                    },
                });
            }
        } catch (error) {
            // Swallow logging errors to not break the request
            console.error('Activity logger error:', error);
        }
    });
    next();
};
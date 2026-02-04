import 'dotenv/config';

import cookieParser from 'cookie-parser';
import cors from 'cors';
import csrf from 'csurf';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import morgan from 'morgan';

import { connectToDatabase } from './config/db.js';
import { activityLogger } from './middleware/activityLogger.js';
import {
    errorHandler,
    notFoundHandler,
} from './middleware/errorHandler.js';
import adminRoutes from './routes/adminRoutes.js';
import authRoutes from './routes/authRoutes.js';
import bookRoutes from './routes/bookRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import couponRoutes from './routes/couponRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import userRoutes from './routes/userRoutes.js';

const app = express();

// Security headers
app.use(helmet());

// CORS
const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:3000';
app.use(cors({ origin: corsOrigin, credentials: true }));

// Body parsing
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Logging
app.use(morgan('combined'));
app.use(activityLogger);

// Rate limiting (basic)
const limiter = rateLimit({ windowMs: Number(process.env.RATE_WINDOW_MS || 60000), max: Number(process.env.RATE_MAX || 100) });
app.use(limiter);

// CSRF protection for cookie-based auth only. Skip if Authorization Bearer token is present.
const csrfProtection = csrf({ cookie: true });
app.use('/api', (req, res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
    const hasBearer = (req.headers.authorization || '').startsWith('Bearer ');
    if (hasBearer) return next();
    return csrfProtection(req, res, next);
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/payments', paymentRoutes);

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// 404 handler
app.use(notFoundHandler);

// Error handler
app.use(errorHandler);

const port = process.env.PORT || 5000;

connectToDatabase()
    .then(() => {
        app.listen(port, () => {
            console.log(`🚀 Server running on http://localhost:${port}`);
            console.log(`📚 API available at http://localhost:${port}/api`);
        });
    })
    .catch((err) => {
        console.error('❌ Failed to connect to database', err);
        process.exit(1);
    });

export default app;
import express from 'express';
import { body } from 'express-validator';

import {
  createPayPalPayment,
  createStripePayment,
  verifyPayment,
} from '../controllers/paymentController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// All payment routes require authentication
router.use(authenticate);

// Stripe payment
router.post(
    '/stripe', [
        body('orderId').notEmpty().withMessage('Order ID is required'),
        body('amount').isFloat({ min: 0 }).withMessage('Amount must be a positive number'),
    ],
    createStripePayment
);

// PayPal payment
router.post(
    '/paypal', [
        body('orderId').notEmpty().withMessage('Order ID is required'),
        body('amount').isFloat({ min: 0 }).withMessage('Amount must be a positive number'),
    ],
    createPayPalPayment
);

// Verify payment
router.post(
    '/verify', [
        body('orderId').notEmpty().withMessage('Order ID is required'),
        body('paymentMethod').isIn(['STRIPE', 'PAYPAL', 'COD', 'CARD']),
    ],
    verifyPayment
);

export default router;
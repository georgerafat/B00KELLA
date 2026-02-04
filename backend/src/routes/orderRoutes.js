import express from 'express';
import { body } from 'express-validator';

import {
    createOrder,
    getOrderById,
    getOrders,
    updateOrderStatus,
} from '../controllers/orderController.js';
import {
    authenticate,
    authorize,
} from '../middleware/auth.js';

const router = express.Router();

// Create new order
router.post(
    '/',
    authenticate, [
        body('books').isArray({ min: 1 }).withMessage('At least one book is required'),
        body('books.*.bookId').notEmpty().withMessage('Book ID is required'),
        body('books.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
        body('pointsUsed').optional().isInt({ min: 0 }),
        body('addressId').optional().isString(),
        body('paymentMethod').optional().isString(),
        body('couponCode').optional().isString(),
    ],
    createOrder
);

// Get all orders (user's own or all if admin)
router.get('/', authenticate, getOrders);

// Get order by ID
router.get('/:id', authenticate, getOrderById);

// Update order status (admin only)
router.put(
    '/:id/status',
    authenticate,
    authorize('admin', 'superadmin'), [
        body('status').optional().isIn(['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED']),
        body('paymentStatus').optional().isIn(['PENDING', 'PAID', 'FAILED', 'REFUNDED']),
    ],
    updateOrderStatus
);

export default router;
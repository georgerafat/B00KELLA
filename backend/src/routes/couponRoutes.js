import express from 'express';
import { body } from 'express-validator';

import {
    createCoupon,
    deleteCoupon,
    getCouponByCode,
    getCoupons,
    updateCoupon,
} from '../controllers/couponController.js';
import {
    authenticate,
    authorize,
} from '../middleware/auth.js';

const router = express.Router();

// Get all coupons (public, but filtered by active status)
router.get('/', getCoupons);

// Get coupon by code (public)
router.get('/code/:code', getCouponByCode);

// Admin routes
router.post(
    '/',
    authenticate,
    authorize('admin', 'superadmin'), [
        body('code').trim().notEmpty().withMessage('Code is required'),
        body('type').isIn(['PERCENTAGE', 'FIXED']).withMessage('Type must be PERCENTAGE or FIXED'),
        body('value').isFloat({ min: 0 }).withMessage('Value must be a positive number'),
        body('minPurchase').optional().isFloat({ min: 0 }),
        body('maxDiscount').optional().isFloat({ min: 0 }),
        body('usageLimit').optional().isInt({ min: 1 }),
        body('validFrom').isISO8601().withMessage('Valid from must be a valid date'),
        body('validUntil').isISO8601().withMessage('Valid until must be a valid date'),
    ],
    createCoupon
);

router.put(
    '/:id',
    authenticate,
    authorize('admin', 'superadmin'), [
        body('type').optional().isIn(['PERCENTAGE', 'FIXED']),
        body('value').optional().isFloat({ min: 0 }),
        body('active').optional().isBoolean(),
    ],
    updateCoupon
);

router.delete('/:id', authenticate, authorize('admin', 'superadmin'), deleteCoupon);

export default router;
import express from 'express';
import { body } from 'express-validator';

import {
    createReview,
    deleteReview,
    getReviews,
    updateReview,
} from '../controllers/reviewController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Get reviews
router.get('/', getReviews);

// Create review
router.post(
    '/',
    authenticate, [
        body('bookId').notEmpty().withMessage('Book ID is required'),
        body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
        body('title').optional().isString().isLength({ max: 200 }),
        body('comment').optional().isString().isLength({ max: 2000 }),
    ],
    createReview
);

// Update review
router.put(
    '/:id',
    authenticate, [
        body('rating').optional().isInt({ min: 1, max: 5 }),
        body('title').optional().isString().isLength({ max: 200 }),
        body('comment').optional().isString().isLength({ max: 2000 }),
    ],
    updateReview
);

// Delete review
router.delete('/:id', authenticate, deleteReview);

export default router;
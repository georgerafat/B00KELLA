import express from 'express';
import { body } from 'express-validator';

import {
    addToWishlist,
    getPoints,
    getProfile,
    getWishlist,
    removeFromWishlist,
    updateProfile,
} from '../controllers/userController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Get user profile
router.get('/profile', authenticate, getProfile);

// Update user profile
router.put(
    '/profile',
    authenticate, [
        body('name').optional().trim().notEmpty(),
        body('avatar').optional().isURL(),
    ],
    updateProfile
);

// Wishlist routes
router.get('/wishlist', authenticate, getWishlist);
router.post(
    '/wishlist',
    authenticate, [body('bookId').notEmpty().withMessage('Book ID is required')],
    addToWishlist
);
router.delete('/wishlist/:bookId', authenticate, removeFromWishlist);

// Points routes
router.get('/points', authenticate, getPoints);

export default router;
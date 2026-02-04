import express from 'express';
import { body } from 'express-validator';

import {
  login,
  logout,
  signup,
} from '../controllers/authController.js';

const router = express.Router();

// Register new user
router.post(
    '/register', [
        body('name').trim().notEmpty().withMessage('Name is required'),
        body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
        body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    ],
    signup
);

// Login
router.post(
    '/login', [
        body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
        body('password').notEmpty().withMessage('Password is required'),
    ],
    login
);

// Logout
router.post('/logout', logout);

export default router;
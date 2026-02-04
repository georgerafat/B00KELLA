import express from 'express';
import { body } from 'express-validator';

import {
    createCategory,
    deleteCategory,
    getCategories,
    getCategoryById,
    updateCategory,
} from '../controllers/categoryController.js';
import {
    authenticate,
    authorize,
} from '../middleware/auth.js';

const router = express.Router();

// Get all categories (public)
router.get('/', getCategories);

// Get category by ID or slug (public)
router.get('/:id', getCategoryById);

// Admin routes
router.post(
    '/',
    authenticate,
    authorize('admin', 'superadmin'), [
        body('name').trim().notEmpty().withMessage('Name is required'),
        body('slug').optional().trim(),
        body('description').optional().isString(),
    ],
    createCategory
);

router.put(
    '/:id',
    authenticate,
    authorize('admin', 'superadmin'), [
        body('name').optional().trim().notEmpty(),
        body('slug').optional().trim(),
    ],
    updateCategory
);

router.delete('/:id', authenticate, authorize('admin', 'superadmin'), deleteCategory);

export default router;
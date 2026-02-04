import express from 'express';
import { body } from 'express-validator';

import {
    createBook,
    deleteBook,
    getBookById,
    getBooks,
    updateBook,
} from '../controllers/bookController.js';
import {
    authenticate,
    authorize,
} from '../middleware/auth.js';

const router = express.Router();

router.get('/', getBooks);
router.get('/:id', getBookById);
router.post(
    '/',
    authenticate,
    authorize('admin', 'superadmin'), [
        body('title').trim().notEmpty().withMessage('Title is required'),
        body('author').trim().notEmpty().withMessage('Author is required'),
        body('categoryId').optional().isString(),
        body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
        body('stock').optional().isInt({ min: 0 }),
    ],
    createBook
);
router.put('/:id', authenticate, authorize('admin', 'superadmin'), updateBook);
router.delete('/:id', authenticate, authorize('admin', 'superadmin'), deleteBook);

export default router;
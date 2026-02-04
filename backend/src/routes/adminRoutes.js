import express from 'express';
import { body } from 'express-validator';

import {
    getAllUsers,
    getStats,
    updateUserRole,
} from '../controllers/adminController.js';
import {
    authenticate,
    authorize,
} from '../middleware/auth.js';

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(authorize('admin', 'superadmin'));

// Get dashboard stats
router.get('/stats', getStats);

// User management
router.get('/users', getAllUsers);
router.put(
    '/users/:id/role', [body('role').isIn(['USER', 'ADMIN', 'VENDOR', 'SUPERADMIN'])],
    updateUserRole
);

export default router;
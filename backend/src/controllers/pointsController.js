import { validationResult } from 'express-validator';
import { prisma } from '../config/db.js';

export const getUserPoints = async(req, res) => {
    try {
        const userId = req.user.id;

        const pointsTransactions = await prisma.pointsTransaction.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });

        const totalPoints = pointsTransactions.reduce((sum, t) => {
            return sum + (t.type === 'EARNED' ? t.amount : -t.amount);
        }, 0);

        return res.json({
            total: totalPoints,
            transactions: pointsTransactions,
        });
    } catch (error) {
        console.error('Get user points error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const adminAdjustPoints = async(req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { userId, amount, description } = req.body;

        // Verify user exists
        const user = await prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Create points transaction
        const transaction = await prisma.pointsTransaction.create({
            data: {
                userId,
                type: amount > 0 ? 'EARNED' : 'REDEEMED',
                amount: Math.abs(amount),
                description: description || `Admin adjustment: ${amount > 0 ? '+' : '-'}${Math.abs(amount)} points`,
            },
        });

        return res.status(201).json(transaction);
    } catch (error) {
        console.error('Admin adjust points error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};
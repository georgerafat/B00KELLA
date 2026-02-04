import { validationResult } from 'express-validator';
import { prisma } from '../config/db.js';

export const getProfile = async(req, res) => {
    try {
        const userId = req.user.id;

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                name: true,
                email: true,
                avatar: true,
                role: true,
                createdAt: true,
            },
        });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Get user points
        const pointsTransactions = await prisma.pointsTransaction.findMany({
            where: { userId },
        });
        const totalPoints = pointsTransactions.reduce((sum, t) => {
            return sum + (t.type === 'EARNED' ? t.amount : -t.amount);
        }, 0);

        // Get user stats
        const [ordersCount, wishlistCount, reviewsCount] = await Promise.all([
            prisma.order.count({ where: { userId } }),
            prisma.wishlistItem.count({ where: { userId } }),
            prisma.review.count({ where: { userId } }),
        ]);

        return res.json({
            ...user,
            points: totalPoints,
            stats: {
                orders: ordersCount,
                wishlist: wishlistCount,
                reviews: reviewsCount,
            },
        });
    } catch (error) {
        console.error('Get profile error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const updateProfile = async(req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const userId = req.user.id;
        const { name, avatar } = req.body;

        const updateData = {};
        if (name) updateData.name = name;
        if (avatar !== undefined) updateData.avatar = avatar;

        const user = await prisma.user.update({
            where: { id: userId },
            data: updateData,
            select: {
                id: true,
                name: true,
                email: true,
                avatar: true,
                role: true,
            },
        });

        return res.json(user);
    } catch (error) {
        console.error('Update profile error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const getWishlist = async(req, res) => {
    try {
        const userId = req.user.id;

        const wishlist = await prisma.wishlistItem.findMany({
            where: { userId },
            include: {
                book: {
                    include: {
                        category: {
                            select: {
                                id: true,
                                name: true,
                                slug: true,
                            },
                        },
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        return res.json(wishlist);
    } catch (error) {
        console.error('Get wishlist error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const addToWishlist = async(req, res) => {
    try {
        const userId = req.user.id;
        const { bookId } = req.body;

        if (!bookId) {
            return res.status(400).json({ message: 'Book ID is required' });
        }

        // Check if book exists
        const book = await prisma.book.findUnique({
            where: { id: bookId },
        });

        if (!book) {
            return res.status(404).json({ message: 'Book not found' });
        }

        // Check if already in wishlist
        const existing = await prisma.wishlistItem.findUnique({
            where: {
                userId_bookId: {
                    userId,
                    bookId,
                },
            },
        });

        if (existing) {
            return res.status(400).json({ message: 'Book already in wishlist' });
        }

        const wishlistItem = await prisma.wishlistItem.create({
            data: {
                userId,
                bookId,
            },
            include: {
                book: true,
            },
        });

        return res.status(201).json(wishlistItem);
    } catch (error) {
        console.error('Add to wishlist error:', error);
        if (error.code === 'P2002') {
            return res.status(400).json({ message: 'Book already in wishlist' });
        }
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const removeFromWishlist = async(req, res) => {
    try {
        const userId = req.user.id;
        const { bookId } = req.params;

        await prisma.wishlistItem.delete({
            where: {
                userId_bookId: {
                    userId,
                    bookId,
                },
            },
        });

        return res.json({ message: 'Removed from wishlist' });
    } catch (error) {
        console.error('Remove from wishlist error:', error);
        if (error.code === 'P2025') {
            return res.status(404).json({ message: 'Wishlist item not found' });
        }
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const getPoints = async(req, res) => {
    try {
        const userId = req.user.id;

        const pointsTransactions = await prisma.pointsTransaction.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: 50,
        });

        const totalPoints = pointsTransactions.reduce((sum, t) => {
            return sum + (t.type === 'EARNED' ? t.amount : -t.amount);
        }, 0);

        return res.json({
            total: totalPoints,
            transactions: pointsTransactions,
        });
    } catch (error) {
        console.error('Get points error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};
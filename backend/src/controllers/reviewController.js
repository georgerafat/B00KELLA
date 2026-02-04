import { validationResult } from 'express-validator';
import { prisma } from '../config/db.js';

export const getReviews = async(req, res) => {
    try {
        const { bookId, page = 1, limit = 20 } = req.query;

        const where = {};
        if (bookId) {
            where.bookId = bookId;
        }

        const total = await prisma.review.count({ where });

        const reviews = await prisma.review.findMany({
            where,
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        avatar: true,
                    },
                },
                book: {
                    select: {
                        id: true,
                        title: true,
                        coverImage: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
            skip: (Number(page) - 1) * Number(limit),
            take: Number(limit),
        });

        return res.json({
            data: reviews,
            total,
            page: Number(page),
            pages: Math.ceil(total / Number(limit)),
        });
    } catch (error) {
        console.error('Get reviews error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const createReview = async(req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { bookId, rating, title, comment } = req.body;
        const userId = req.user.id;

        // Check if user already reviewed this book
        const existing = await prisma.review.findUnique({
            where: {
                userId_bookId: {
                    userId,
                    bookId,
                },
            },
        });

        if (existing) {
            return res.status(400).json({ message: 'You have already reviewed this book' });
        }

        // Verify book exists
        const book = await prisma.book.findUnique({
            where: { id: bookId },
        });

        if (!book) {
            return res.status(404).json({ message: 'Book not found' });
        }

        // Create review
        const review = await prisma.review.create({
            data: {
                userId,
                bookId,
                rating: Number(rating),
                title: title || null,
                comment: comment || '',
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        avatar: true,
                    },
                },
            },
        });

        // Update book rating
        const allReviews = await prisma.review.findMany({
            where: { bookId },
            select: { rating: true },
        });

        const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

        await prisma.book.update({
            where: { id: bookId },
            data: {
                rating: Math.round(avgRating * 10) / 10,
                ratingCount: allReviews.length,
            },
        });

        return res.status(201).json(review);
    } catch (error) {
        console.error('Create review error:', error);
        if (error.code === 'P2002') {
            return res.status(400).json({ message: 'You have already reviewed this book' });
        }
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const updateReview = async(req, res) => {
    try {
        const { id } = req.params;
        const { rating, title, comment } = req.body;
        const userId = req.user.id;

        // Check if review exists and belongs to user
        const review = await prisma.review.findUnique({
            where: { id },
        });

        if (!review) {
            return res.status(404).json({ message: 'Review not found' });
        }

        if (review.userId !== userId) {
            return res.status(403).json({ message: 'Forbidden' });
        }

        // Update review
        const updatedReview = await prisma.review.update({
            where: { id },
            data: {
                rating: rating ? Number(rating) : undefined,
                title: title !== undefined ? title : undefined,
                comment: comment !== undefined ? comment : undefined,
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        avatar: true,
                    },
                },
            },
        });

        // Update book rating if rating changed
        if (rating) {
            const allReviews = await prisma.review.findMany({
                where: { bookId: review.bookId },
                select: { rating: true },
            });

            const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

            await prisma.book.update({
                where: { id: review.bookId },
                data: {
                    rating: Math.round(avgRating * 10) / 10,
                },
            });
        }

        return res.json(updatedReview);
    } catch (error) {
        console.error('Update review error:', error);
        if (error.code === 'P2025') {
            return res.status(404).json({ message: 'Review not found' });
        }
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const deleteReview = async(req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const userRole = req.user.role;

        // Check if review exists
        const review = await prisma.review.findUnique({
            where: { id },
        });

        if (!review) {
            return res.status(404).json({ message: 'Review not found' });
        }

        // Check authorization (user can delete own review, admin can delete any)
        if (review.userId !== userId && userRole !== 'ADMIN' && userRole !== 'SUPERADMIN') {
            return res.status(403).json({ message: 'Forbidden' });
        }

        const bookId = review.bookId;

        // Delete review
        await prisma.review.delete({
            where: { id },
        });

        // Update book rating
        const allReviews = await prisma.review.findMany({
            where: { bookId },
            select: { rating: true },
        });

        if (allReviews.length > 0) {
            const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
            await prisma.book.update({
                where: { id: bookId },
                data: {
                    rating: Math.round(avgRating * 10) / 10,
                    ratingCount: allReviews.length,
                },
            });
        } else {
            await prisma.book.update({
                where: { id: bookId },
                data: {
                    rating: 0,
                    ratingCount: 0,
                },
            });
        }

        return res.json({ message: 'Review deleted successfully' });
    } catch (error) {
        console.error('Delete review error:', error);
        if (error.code === 'P2025') {
            return res.status(404).json({ message: 'Review not found' });
        }
        return res.status(500).json({ message: 'Internal server error' });
    }
};
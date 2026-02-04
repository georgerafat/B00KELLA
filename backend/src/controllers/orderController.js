import { validationResult } from 'express-validator';

import { prisma } from '../config/db.js';

const POINT_VALUE = 5; // 1 point = 5 currency units

export const createOrder = async(req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { books, pointsUsed = 0, couponCode, addressId, paymentMethod } = req.body;

        if (!Array.isArray(books) || books.length === 0) {
            return res.status(400).json({ message: 'Books required' });
        }

        const userId = req.user.id;

        // Verify user exists
        const user = await prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Get user's total points
        const pointsTransactions = await prisma.pointsTransaction.findMany({
            where: { userId },
        });
        const userPoints = pointsTransactions.reduce((sum, t) => {
            return sum + (t.type === 'EARNED' ? t.amount : -t.amount);
        }, 0);

        // Fetch books and validate
        const bookIds = books.map((b) => b.bookId);
        const bookDocs = await prisma.book.findMany({
            where: { id: { in: bookIds }, active: true },
        });

        if (bookDocs.length !== bookIds.length) {
            return res.status(400).json({ message: 'One or more books not found' });
        }

        const bookMap = new Map(bookDocs.map((b) => [b.id, b]));

        // Calculate totals
        let subtotal = 0;
        const orderItems = [];

        for (const item of books) {
            const book = bookMap.get(item.bookId);
            if (!book) {
                return res.status(400).json({ message: `Book ${item.bookId} not found` });
            }
            if (book.stock < item.quantity) {
                return res.status(400).json({ message: `Insufficient stock for ${book.title}` });
            }

            const itemPrice = book.discountPrice || book.price;
            const itemSubtotal = itemPrice * item.quantity;
            subtotal += itemSubtotal;

            orderItems.push({
                bookId: book.id,
                quantity: item.quantity,
                price: itemPrice,
                subtotal: itemSubtotal,
            });
        }

        // Apply coupon if provided
        let discount = 0;
        let couponId = null;
        if (couponCode) {
            const coupon = await prisma.coupon.findFirst({
                where: {
                    code: couponCode.toUpperCase(),
                    active: true,
                    validFrom: { lte: new Date() },
                    validUntil: { gte: new Date() },
                },
            });

            if (coupon) {
                if (subtotal >= (coupon.minPurchase || 0)) {
                    if (coupon.type === 'PERCENTAGE') {
                        discount = Math.min((coupon.value / 100) * subtotal, coupon.maxDiscount || Infinity);
                    } else {
                        discount = Math.min(coupon.value, subtotal);
                    }
                    couponId = coupon.id;
                }
            }
        }

        const afterDiscount = Math.max(0, subtotal - discount);

        // Calculate points redemption
        const maxRedeemable = Math.min(userPoints, Math.floor(afterDiscount / POINT_VALUE));
        const redeem = Math.min(Number(pointsUsed), maxRedeemable);
        const totalPrice = Math.max(0, afterDiscount - redeem * POINT_VALUE);

        // Get or create default address
        let finalAddressId = addressId;
        if (!finalAddressId) {
            const defaultAddress = await prisma.address.findFirst({
                where: { userId, isDefault: true },
            });
            if (defaultAddress) {
                finalAddressId = defaultAddress.id;
            } else {
                // Create a temporary address or return error
                return res.status(400).json({ message: 'Address is required' });
            }
        }

        // Create order in transaction
        const order = await prisma.$transaction(async(tx) => {
            // Update book stock
            for (const item of orderItems) {
                await tx.book.update({
                    where: { id: item.bookId },
                    data: { stock: { decrement: item.quantity } },
                });
            }

            // Deduct points if used
            if (redeem > 0) {
                await tx.pointsTransaction.create({
                    data: {
                        userId,
                        type: 'REDEEMED',
                        amount: redeem,
                        description: `Points redeemed for order`,
                    },
                });
            }

            // Generate order number
            const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

            // Create order
            const newOrder = await tx.order.create({
                data: {
                    orderNumber,
                    userId,
                    addressId: finalAddressId,
                    status: 'PENDING',
                    paymentStatus: 'PENDING',
                    paymentMethod: paymentMethod || 'COD',
                    subtotal,
                    discount,
                    total: totalPrice,
                    pointsUsed: redeem,
                    couponId,
                    items: {
                        create: orderItems.map((item) => ({
                            bookId: item.bookId,
                            quantity: item.quantity,
                            price: item.price,
                            subtotal: item.subtotal,
                        })),
                    },
                },
                include: {
                    items: {
                        include: {
                            book: true,
                        },
                    },
                    address: true,
                },
            });

            // Earn points (1 point per 20 currency units)
            const pointsEarned = Math.floor(totalPrice / 20);
            if (pointsEarned > 0) {
                await tx.pointsTransaction.create({
                    data: {
                        userId,
                        type: 'EARNED',
                        amount: pointsEarned,
                        description: `Points earned from order ${orderNumber}`,
                        orderId: newOrder.id,
                    },
                });

                // Update order with points earned
                await tx.order.update({
                    where: { id: newOrder.id },
                    data: { pointsEarned },
                });
            }

            // Update coupon usage
            if (couponId) {
                await tx.coupon.update({
                    where: { id: couponId },
                    data: {
                        usedCount: { increment: 1 },
                    },
                });
            }

            return newOrder;
        });

        return res.status(201).json({
            message: 'Order created successfully',
            order: {
                id: order.id,
                orderNumber: order.orderNumber,
                total: order.total,
                pointsUsed: order.pointsUsed,
                pointsEarned: order.pointsEarned,
            },
        });
    } catch (error) {
        console.error('Create order error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const getOrders = async(req, res) => {
    try {
        const { page = 1, limit = 20, status } = req.query;
        const userId = req.user.id;
        const userRole = req.user.role;

        const where = {};

        // Admin can see all orders, users only their own
        if (userRole !== 'ADMIN' && userRole !== 'SUPERADMIN') {
            where.userId = userId;
        }

        if (status) {
            where.status = status;
        }

        const total = await prisma.order.count({ where });

        const orders = await prisma.order.findMany({
            where,
            include: {
                items: {
                    include: {
                        book: {
                            select: {
                                id: true,
                                title: true,
                                author: true,
                                coverImage: true,
                                price: true,
                                discountPrice: true,
                            },
                        },
                    },
                },
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                address: true,
                coupon: {
                    select: {
                        code: true,
                        type: true,
                        value: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
            skip: (Number(page) - 1) * Number(limit),
            take: Number(limit),
        });

        return res.json({
            data: orders,
            total,
            page: Number(page),
            pages: Math.ceil(total / Number(limit)),
        });
    } catch (error) {
        console.error('Get orders error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const getOrderById = async(req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const userRole = req.user.role;

        const order = await prisma.order.findUnique({
            where: { id },
            include: {
                items: {
                    include: {
                        book: true,
                    },
                },
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                address: true,
                coupon: true,
                transactions: true,
            },
        });

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        // Check authorization
        if (userRole !== 'ADMIN' && userRole !== 'SUPERADMIN' && order.userId !== userId) {
            return res.status(403).json({ message: 'Forbidden' });
        }

        return res.json(order);
    } catch (error) {
        console.error('Get order by ID error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const updateOrderStatus = async(req, res) => {
    try {
        const { id } = req.params;
        const { status, paymentStatus } = req.body;

        const updateData = {};
        if (status) updateData.status = status;
        if (paymentStatus) updateData.paymentStatus = paymentStatus;

        const order = await prisma.order.update({
            where: { id },
            data: updateData,
            include: {
                items: {
                    include: {
                        book: true,
                    },
                },
            },
        });

        return res.json(order);
    } catch (error) {
        console.error('Update order status error:', error);
        if (error.code === 'P2025') {
            return res.status(404).json({ message: 'Order not found' });
        }
        return res.status(500).json({ message: 'Internal server error' });
    }
};
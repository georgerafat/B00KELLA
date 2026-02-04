import { prisma } from '../config/db.js';

export const getStats = async(req, res) => {
    try {
        const [
            totalOrders,
            totalUsers,
            totalBooks,
            totalRevenue,
            recentOrders,
            topBooks,
            lowStockBooks,
        ] = await Promise.all([
            // Total orders
            prisma.order.count(),

            // Total users
            prisma.user.count(),

            // Total books
            prisma.book.count({ where: { active: true } }),

            // Total revenue
            prisma.order.aggregate({
                where: {
                    paymentStatus: 'PAID',
                },
                _sum: {
                    total: true,
                },
            }),

            // Recent orders
            prisma.order.findMany({
                take: 10,
                orderBy: { createdAt: 'desc' },
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                    items: {
                        include: {
                            book: {
                                select: {
                                    id: true,
                                    title: true,
                                    coverImage: true,
                                },
                            },
                        },
                    },
                },
            }),

            // Top selling books
            prisma.orderItem.groupBy({
                by: ['bookId'],
                _sum: {
                    quantity: true,
                },
                orderBy: {
                    _sum: {
                        quantity: 'desc',
                    },
                },
                take: 10,
            }),

            // Low stock books
            prisma.book.findMany({
                where: {
                    active: true,
                    stock: {
                        lte: 5,
                    },
                },
                select: {
                    id: true,
                    title: true,
                    stock: true,
                    coverImage: true,
                },
                orderBy: {
                    stock: 'asc',
                },
                take: 10,
            }),
        ]);

        // Get book details for top books
        const topBookIds = topBooks.map((b) => b.bookId);
        const topBooksDetails = await prisma.book.findMany({
            where: {
                id: { in: topBookIds },
            },
            select: {
                id: true,
                title: true,
                author: true,
                coverImage: true,
                price: true,
            },
        });

        const topBooksWithSales = topBooksDetails.map((book) => {
            const sales = topBooks.find((b) => b.bookId === book.id);
            return {
                ...book,
                sold: sales ? ._sum.quantity || 0,
            };
        });

        // Calculate growth (last 30 days vs previous 30 days)
        const now = new Date();
        const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        const last60Days = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

        const [ordersLast30, ordersPrevious30] = await Promise.all([
            prisma.order.count({
                where: {
                    createdAt: {
                        gte: last30Days,
                    },
                },
            }),
            prisma.order.count({
                where: {
                    createdAt: {
                        gte: last60Days,
                        lt: last30Days,
                    },
                },
            }),
        ]);

        const orderGrowth = ordersPrevious30 > 0 ?
            ((ordersLast30 - ordersPrevious30) / ordersPrevious30) * 100 :
            ordersLast30 > 0 ? 100 : 0;

        return res.json({
            overview: {
                totalOrders,
                totalUsers,
                totalBooks,
                totalRevenue: totalRevenue._sum.total || 0,
                orderGrowth: Math.round(orderGrowth * 10) / 10,
            },
            recentOrders,
            topBooks: topBooksWithSales,
            lowStockBooks,
        });
    } catch (error) {
        console.error('Get admin stats error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const getAllUsers = async(req, res) => {
    try {
        const { page = 1, limit = 20, search } = req.query;

        const where = {};
        if (search) {
            where.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
            ];
        }

        const total = await prisma.user.count({ where });

        const users = await prisma.user.findMany({
            where,
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
            },
            orderBy: { createdAt: 'desc' },
            skip: (Number(page) - 1) * Number(limit),
            take: Number(limit),
        });

        // Get points for each user
        const usersWithPoints = await Promise.all(
            users.map(async(user) => {
                const pointsTransactions = await prisma.pointsTransaction.findMany({
                    where: { userId: user.id },
                });
                const points = pointsTransactions.reduce((sum, t) => {
                    return sum + (t.type === 'EARNED' ? t.amount : -t.amount);
                }, 0);

                return {
                    ...user,
                    points,
                };
            })
        );

        return res.json({
            data: usersWithPoints,
            total,
            page: Number(page),
            pages: Math.ceil(total / Number(limit)),
        });
    } catch (error) {
        console.error('Get all users error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const updateUserRole = async(req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;

        if (!['USER', 'ADMIN', 'VENDOR', 'SUPERADMIN'].includes(role)) {
            return res.status(400).json({ message: 'Invalid role' });
        }

        const user = await prisma.user.update({
            where: { id },
            data: { role },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
            },
        });

        return res.json(user);
    } catch (error) {
        console.error('Update user role error:', error);
        if (error.code === 'P2025') {
            return res.status(404).json({ message: 'User not found' });
        }
        return res.status(500).json({ message: 'Internal server error' });
    }
};
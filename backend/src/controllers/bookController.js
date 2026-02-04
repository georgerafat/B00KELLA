import { validationResult } from 'express-validator';
import { prisma } from '../config/db.js';

export const getBooks = async(req, res) => {
    try {
        const {
            q,
            category,
            categoryId,
            minPrice,
            maxPrice,
            sort = 'newest',
            page = 1,
            limit = 20,
            featured,
            bestseller,
            trending,
        } = req.query;

        const where = {
            active: true,
        };

        // Search query
        if (q) {
            where.OR = [
                { title: { contains: q, mode: 'insensitive' } },
                { author: { contains: q, mode: 'insensitive' } },
                { description: { contains: q, mode: 'insensitive' } },
            ];
        }

        // Category filter
        if (categoryId) {
            where.categoryId = categoryId;
        } else if (category) {
            const categoryRecord = await prisma.category.findFirst({
                where: { slug: category },
            });
            if (categoryRecord) {
                where.categoryId = categoryRecord.id;
            }
        }

        // Price filter
        if (minPrice || maxPrice) {
            where.price = {};
            if (minPrice) where.price.gte = Number(minPrice);
            if (maxPrice) where.price.lte = Number(maxPrice);
        }

        // Featured/Bestseller/Trending
        if (featured === 'true') where.featured = true;
        if (bestseller === 'true') where.bestseller = true;
        if (trending === 'true') where.trending = true;

        // Sort options
        const sortMap = {
            newest: { createdAt: 'desc' },
            oldest: { createdAt: 'asc' },
            priceAsc: { price: 'asc' },
            priceDesc: { price: 'desc' },
            rating: { rating: 'desc' },
            title: { title: 'asc' },
        };

        const orderBy = sortMap[sort] || sortMap.newest;

        // Get total count
        const total = await prisma.book.count({ where });

        // Get books with pagination
        const books = await prisma.book.findMany({
            where,
            include: {
                category: {
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                    },
                },
                vendor: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                _count: {
                    select: {
                        reviews: true,
                    },
                },
            },
            orderBy,
            skip: (Number(page) - 1) * Number(limit),
            take: Number(limit),
        });

        return res.json({
            data: books,
            total,
            page: Number(page),
            pages: Math.ceil(total / Number(limit)),
        });
    } catch (error) {
        console.error('Get books error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const getBookById = async(req, res) => {
    try {
        const { id } = req.params;

        const book = await prisma.book.findUnique({
            where: { id },
            include: {
                category: true,
                vendor: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                reviews: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                avatar: true,
                            },
                        },
                    },
                    orderBy: { createdAt: 'desc' },
                    take: 10,
                },
                _count: {
                    select: {
                        reviews: true,
                        readingHistory: true,
                    },
                },
            },
        });

        if (!book) {
            return res.status(404).json({ message: 'Book not found' });
        }

        return res.json(book);
    } catch (error) {
        console.error('Get book by ID error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const createBook = async(req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const {
            title,
            author,
            categoryId,
            description,
            shortDescription,
            coverImage,
            images,
            price,
            discountPrice,
            stock,
            publishYear,
            edition,
            language,
            pages,
            publisher,
            tags,
            featured,
            bestseller,
            trending,
        } = req.body;

        // Validate category exists
        if (categoryId) {
            const category = await prisma.category.findUnique({
                where: { id: categoryId },
            });
            if (!category) {
                return res.status(400).json({ message: 'Category not found' });
            }
        }

        // Generate slug from title
        const slug = title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');

        const book = await prisma.book.create({
            data: {
                title,
                slug,
                author,
                categoryId: categoryId || undefined,
                description: description || '',
                shortDescription,
                coverImage: coverImage || '',
                images: images || [],
                price: Number(price),
                discountPrice: discountPrice ? Number(discountPrice) : null,
                stock: stock ? Number(stock) : 0,
                publishYear: publishYear ? Number(publishYear) : null,
                edition,
                language: language || 'en',
                pages: pages ? Number(pages) : null,
                publisher,
                tags: tags || [],
                featured: featured === true,
                bestseller: bestseller === true,
                trending: trending === true,
            },
            include: {
                category: true,
            },
        });

        return res.status(201).json(book);
    } catch (error) {
        console.error('Create book error:', error);
        if (error.code === 'P2002') {
            return res.status(409).json({ message: 'Book with this slug already exists' });
        }
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const updateBook = async(req, res) => {
    try {
        const { id } = req.params;
        const updateData = {...req.body };

        // Remove fields that shouldn't be updated directly
        delete updateData.id;
        delete updateData.createdAt;

        // Convert numeric fields
        if (updateData.price) updateData.price = Number(updateData.price);
        if (updateData.discountPrice) updateData.discountPrice = Number(updateData.discountPrice);
        if (updateData.stock !== undefined) updateData.stock = Number(updateData.stock);

        const book = await prisma.book.update({
            where: { id },
            data: updateData,
            include: {
                category: true,
            },
        });

        return res.json(book);
    } catch (error) {
        console.error('Update book error:', error);
        if (error.code === 'P2025') {
            return res.status(404).json({ message: 'Book not found' });
        }
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const deleteBook = async(req, res) => {
    try {
        const { id } = req.params;

        await prisma.book.delete({
            where: { id },
        });

        return res.json({ message: 'Book deleted successfully' });
    } catch (error) {
        console.error('Delete book error:', error);
        if (error.code === 'P2025') {
            return res.status(404).json({ message: 'Book not found' });
        }
        return res.status(500).json({ message: 'Internal server error' });
    }
};  }
};
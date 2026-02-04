import { validationResult } from 'express-validator';
import { prisma } from '../config/db.js';

export const getCategories = async(req, res) => {
    try {
        const categories = await prisma.category.findMany({
            include: {
                _count: {
                    select: {
                        books: true,
                    },
                },
            },
            orderBy: { name: 'asc' },
        });

        return res.json({ data: categories });
    } catch (error) {
        console.error('Get categories error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const getCategoryById = async(req, res) => {
    try {
        const { id } = req.params;

        // Try to find by ID first, then by slug
        const category = await prisma.category.findFirst({
            where: {
                OR: [
                    { id },
                    { slug: id },
                ],
            },
            include: {
                books: {
                    take: 20,
                    orderBy: { createdAt: 'desc' },
                },
                _count: {
                    select: {
                        books: true,
                    },
                },
            },
        });

        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }

        return res.json(category);
    } catch (error) {
        console.error('Get category by ID error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const createCategory = async(req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { name, slug, description, image, parentId } = req.body;

        // Generate slug from name if not provided
        const categorySlug = slug || name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');

        // Check if slug already exists
        const existing = await prisma.category.findUnique({
            where: { slug: categorySlug },
        });

        if (existing) {
            return res.status(409).json({ message: 'Category with this slug already exists' });
        }

        const category = await prisma.category.create({
            data: {
                name,
                slug: categorySlug,
                description,
                image,
                parentId: parentId || undefined,
            },
        });

        return res.status(201).json(category);
    } catch (error) {
        console.error('Create category error:', error);
        if (error.code === 'P2002') {
            return res.status(409).json({ message: 'Category with this name or slug already exists' });
        }
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const updateCategory = async(req, res) => {
    try {
        const { id } = req.params;
        const updateData = {...req.body };

        // Generate slug if name is updated
        if (updateData.name && !updateData.slug) {
            updateData.slug = updateData.name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
        }

        const category = await prisma.category.update({
            where: { id },
            data: updateData,
        });

        return res.json(category);
    } catch (error) {
        console.error('Update category error:', error);
        if (error.code === 'P2025') {
            return res.status(404).json({ message: 'Category not found' });
        }
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const deleteCategory = async(req, res) => {
    try {
        const { id } = req.params;

        // Check if category has books
        const category = await prisma.category.findUnique({
            where: { id },
            include: {
                _count: {
                    select: {
                        books: true,
                    },
                },
            },
        });

        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }

        if (category._count.books > 0) {
            return res.status(400).json({
                message: `Cannot delete category with ${category._count.books} books. Please reassign books first.`,
            });
        }

        await prisma.category.delete({
            where: { id },
        });

        return res.json({ message: 'Category deleted successfully' });
    } catch (error) {
        console.error('Delete category error:', error);
        if (error.code === 'P2025') {
            return res.status(404).json({ message: 'Category not found' });
        }
        return res.status(500).json({ message: 'Internal server error' });
    }
};
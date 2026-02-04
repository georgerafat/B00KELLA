import { validationResult } from 'express-validator';

import { prisma } from '../config/db.js';

export const getCoupons = async(req, res) => {
    try {
        const { active, page = 1, limit = 20 } = req.query;

        const where = {};
        if (active === 'true') {
            where.active = true;
            where.validFrom = { lte: new Date() };
            where.validUntil = { gte: new Date() };
        }

        const total = await prisma.coupon.count({ where });

        const coupons = await prisma.coupon.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            skip: (Number(page) - 1) * Number(limit),
            take: Number(limit),
        });

        return res.json({
            data: coupons,
            total,
            page: Number(page),
            pages: Math.ceil(total / Number(limit)),
        });
    } catch (error) {
        console.error('Get coupons error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const getCouponByCode = async(req, res) => {
    try {
        const { code } = req.params;

        const coupon = await prisma.coupon.findUnique({
            where: { code: code.toUpperCase() },
        });

        if (!coupon) {
            return res.status(404).json({ message: 'Coupon not found' });
        }

        // Check if coupon is valid
        const now = new Date();
        if (!coupon.active) {
            return res.status(400).json({ message: 'Coupon is not active' });
        }
        if (coupon.validFrom > now) {
            return res.status(400).json({ message: 'Coupon is not yet valid' });
        }
        if (coupon.validUntil < now) {
            return res.status(400).json({ message: 'Coupon has expired' });
        }
        if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
            return res.status(400).json({ message: 'Coupon usage limit reached' });
        }

        return res.json(coupon);
    } catch (error) {
        console.error('Get coupon by code error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const createCoupon = async(req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const {
            code,
            type,
            value,
            minPurchase,
            maxDiscount,
            usageLimit,
            validFrom,
            validUntil,
        } = req.body;

        const coupon = await prisma.coupon.create({
            data: {
                code: code.toUpperCase(),
                type: type.toUpperCase(),
                value: Number(value),
                minPurchase: minPurchase ? Number(minPurchase) : null,
                maxDiscount: maxDiscount ? Number(maxDiscount) : null,
                usageLimit: usageLimit ? Number(usageLimit) : null,
                validFrom: new Date(validFrom),
                validUntil: new Date(validUntil),
                active: true,
            },
        });

        return res.status(201).json(coupon);
    } catch (error) {
        console.error('Create coupon error:', error);
        if (error.code === 'P2002') {
            return res.status(409).json({ message: 'Coupon code already exists' });
        }
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const updateCoupon = async(req, res) => {
    try {
        const { id } = req.params;
        const updateData = {...req.body };

        // Convert dates if provided
        if (updateData.validFrom) updateData.validFrom = new Date(updateData.validFrom);
        if (updateData.validUntil) updateData.validUntil = new Date(updateData.validUntil);

        // Convert numeric fields
        if (updateData.value) updateData.value = Number(updateData.value);
        if (updateData.minPurchase !== undefined) {
            updateData.minPurchase = updateData.minPurchase ? Number(updateData.minPurchase) : null;
        }
        if (updateData.maxDiscount !== undefined) {
            updateData.maxDiscount = updateData.maxDiscount ? Number(updateData.maxDiscount) : null;
        }
        if (updateData.usageLimit !== undefined) {
            updateData.usageLimit = updateData.usageLimit ? Number(updateData.usageLimit) : null;
        }

        const coupon = await prisma.coupon.update({
            where: { id },
            data: updateData,
        });

        return res.json(coupon);
    } catch (error) {
        console.error('Update coupon error:', error);
        if (error.code === 'P2025') {
            return res.status(404).json({ message: 'Coupon not found' });
        }
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const deleteCoupon = async(req, res) => {
    try {
        const { id } = req.params;

        await prisma.coupon.delete({
            where: { id },
        });

        return res.json({ message: 'Coupon deleted successfully' });
    } catch (error) {
        console.error('Delete coupon error:', error);
        if (error.code === 'P2025') {
            return res.status(404).json({ message: 'Coupon not found' });
        }
        return res.status(500).json({ message: 'Internal server error' });
    }
};
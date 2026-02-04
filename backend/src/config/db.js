import dotenv from 'dotenv';
import { resolve } from 'path';

import { PrismaClient } from '@prisma/client';

// Load environment variables
dotenv.config({ path: resolve(process.cwd(), '../Bookella.env') });
dotenv.config({ path: resolve(process.cwd(), '../.env') });

const globalForPrisma = globalThis;

export const prisma = globalForPrisma.prisma || new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export const connectToDatabase = async() => {
    try {
        await prisma.$connect();
        console.log('✅ Connected to MongoDB via Prisma');
        return prisma;
    } catch (error) {
        console.error('❌ Failed to connect to database:', error);
        throw error;
    }
};

export default prisma;
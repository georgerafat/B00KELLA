import * as bcrypt from 'bcryptjs';
import { config } from 'dotenv';
import { resolve } from 'path';

import { PrismaClient } from '@prisma/client';

config({ path: resolve(process.cwd(), '.env') });

const prisma = new PrismaClient();

async function main() {
  const email = process.env.CREATE_ADMIN_EMAIL;
  const password = process.env.CREATE_ADMIN_PASSWORD;
  const name = process.env.CREATE_ADMIN_NAME || "Admin User";

  if (!email || !password) {
    console.error('Set CREATE_ADMIN_EMAIL and CREATE_ADMIN_PASSWORD in .env');
    process.exit(1);
  }

  // Check if admin already exists
  const existingAdmin = await prisma.user.findUnique({
    where: { email },
  });

  if (existingAdmin) {
    console.log("Admin user already exists!");
    return;
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 12);

  // Create admin user
  const admin = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      name,
      role: "ADMIN",
      emailVerified: true,
    },
  });

  console.log("Admin user created successfully!");
  console.log("Email:", email);
  console.log("Password:", password);
  console.log("Role:", admin.role);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });


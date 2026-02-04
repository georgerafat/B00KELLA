import bcrypt from 'bcryptjs';
import { config } from 'dotenv';
import { resolve } from 'path';

import { PrismaClient } from '@prisma/client';

// Load environment variables - .env takes precedence
config({ path: resolve(process.cwd(), '.env') });
config({ path: resolve(process.cwd(), 'Bookella.env'), override: false });

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required. Copy env.example to .env and set DATABASE_URL.');
}

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting seed...");

  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@bookella.com" },
    update: {},
    create: {
      email: "admin@bookella.com",
      password: adminPassword,
      name: "Admin User",
      role: "ADMIN",
      emailVerified: true,
    },
  });
  console.log("✅ Admin user created:", admin.email);

  // Create test user
  const userPassword = await bcrypt.hash("user123", 10);
  const user = await prisma.user.upsert({
    where: { email: "user@bookella.com" },
    update: {},
    create: {
      email: "user@bookella.com",
      password: userPassword,
      name: "Test User",
      role: "USER",
      emailVerified: true,
    },
  });
  console.log("✅ Test user created:", user.email);

  // Create categories
  const categories = [
    {
      name: "كتب عربية",
      slug: "arabic",
      description: "كتب باللغة العربية في مختلف المجالات",
    },
    {
      name: "كتب إنجليزية",
      slug: "english",
      description: "English books in various fields",
    },
    {
      name: "تطوير الذات",
      slug: "self-development",
      description: "كتب تطوير الذات والنمو الشخصي",
    },
    {
      name: "تكنولوجيا",
      slug: "technology",
      description: "كتب التكنولوجيا والبرمجة",
    },
    {
      name: "أدب وشعر",
      slug: "literature",
      description: "كتب الأدب والشعر",
    },
    {
      name: "تاريخ",
      slug: "history",
      description: "كتب التاريخ والحضارات",
    },
    {
      name: "علم النفس",
      slug: "psychology",
      description: "كتب علم النفس والسلوك",
    },
  ];

  const createdCategories = [];
  for (const category of categories) {
    const created = await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    });
    createdCategories.push(created);
    console.log(`✅ Category created: ${category.name}`);
  }

  // Create sample books
  const books = [
    {
      title: "أسرار النجاح في الحياة",
      slug: "secrets-of-success",
      author: "د. أحمد محمد",
      description: "كتاب شامل عن أسرار النجاح في الحياة العملية والشخصية. يحتوي على نصائح عملية وتجارب حقيقية.",
      shortDescription: "كتاب شامل عن أسرار النجاح",
      coverImage: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400",
      price: 200,
      discountPrice: 150,
      stock: 100,
      categoryId: createdCategories[2].id, // تطوير الذات
      featured: true,
      bestseller: true,
      rating: 4.5,
      ratingCount: 1234,
      language: "ar",
      pages: 300,
      publisher: "دار النشر",
      tags: ["نجاح", "تطوير الذات", "حياة"],
    },
    {
      title: "فن إدارة الوقت",
      slug: "time-management",
      author: "د. سارة أحمد",
      description: "دليل شامل لإدارة الوقت بفعالية وتحقيق أقصى استفادة من كل دقيقة.",
      shortDescription: "دليل شامل لإدارة الوقت",
      coverImage: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400",
      price: 150,
      stock: 80,
      categoryId: createdCategories[2].id, // تطوير الذات
      featured: true,
      rating: 4.8,
      ratingCount: 2345,
      language: "ar",
      pages: 250,
      publisher: "دار النشر",
      tags: ["وقت", "إدارة", "إنتاجية"],
    },
    {
      title: "البرمجة للمبتدئين",
      slug: "programming-basics",
      author: "محمد علي",
      description: "مقدمة شاملة لتعلم البرمجة من الصفر. مناسب للمبتدئين الذين يريدون البدء في عالم البرمجة.",
      shortDescription: "مقدمة شاملة لتعلم البرمجة",
      coverImage: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400",
      price: 240,
      discountPrice: 200,
      stock: 120,
      categoryId: createdCategories[3].id, // تكنولوجيا
      featured: true,
      trending: true,
      rating: 4.6,
      ratingCount: 4567,
      language: "ar",
      pages: 400,
      publisher: "دار النشر",
      tags: ["برمجة", "تعلم", "مبتدئين"],
    },
    {
      title: "علم النفس الحديث",
      slug: "modern-psychology",
      author: "د. فاطمة حسن",
      description: "استكشاف علم النفس الحديث وفهم السلوك البشري والعقل.",
      shortDescription: "استكشاف علم النفس الحديث",
      coverImage: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400",
      price: 190,
      stock: 90,
      categoryId: createdCategories[6].id, // علم النفس
      featured: true,
      rating: 4.9,
      ratingCount: 5678,
      language: "ar",
      pages: 350,
      publisher: "دار النشر",
      tags: ["نفس", "سلوك", "عقل"],
    },
    {
      title: "الذكاء الاصطناعي",
      slug: "artificial-intelligence",
      author: "د. خالد السعيد",
      description: "دليل شامل لفهم الذكاء الاصطناعي وتطبيقاته في الحياة الحديثة.",
      shortDescription: "دليل شامل للذكاء الاصطناعي",
      coverImage: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400",
      price: 300,
      discountPrice: 250,
      stock: 70,
      categoryId: createdCategories[3].id, // تكنولوجيا
      featured: true,
      bestseller: true,
      rating: 4.8,
      ratingCount: 6789,
      language: "ar",
      pages: 500,
      publisher: "دار النشر",
      tags: ["ذكاء اصطناعي", "تكنولوجيا", "مستقبل"],
    },
    {
      title: "تاريخ الحضارات",
      slug: "history-of-civilizations",
      author: "د. عمر محمود",
      description: "رحلة عبر تاريخ الحضارات الإنسانية من العصور القديمة حتى العصر الحديث.",
      shortDescription: "رحلة عبر تاريخ الحضارات",
      coverImage: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400",
      price: 220,
      stock: 60,
      categoryId: createdCategories[5].id, // تاريخ
      rating: 4.7,
      ratingCount: 3456,
      language: "ar",
      pages: 450,
      publisher: "دار النشر",
      tags: ["تاريخ", "حضارات", "إنسانية"],
    },
    {
      title: "الشعر العربي الحديث",
      slug: "modern-arabic-poetry",
      author: "أحمد الشاعر",
      description: "مجموعة من أجمل القصائد الشعرية العربية الحديثة.",
      shortDescription: "مجموعة من أجمل القصائد",
      coverImage: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400",
      price: 100,
      stock: 150,
      categoryId: createdCategories[4].id, // أدب وشعر
      rating: 4.6,
      ratingCount: 2345,
      language: "ar",
      pages: 200,
      publisher: "دار النشر",
      tags: ["شعر", "أدب", "عربي"],
    },
    {
      title: "The Great Gatsby",
      slug: "great-gatsby",
      author: "F. Scott Fitzgerald",
      description: "A classic American novel about the Jazz Age and the American Dream.",
      shortDescription: "A classic American novel",
      coverImage: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400",
      price: 19.99,
      stock: 200,
      categoryId: createdCategories[1].id, // كتب إنجليزية
      featured: true,
      bestseller: true,
      rating: 4.5,
      ratingCount: 12345,
      language: "en",
      pages: 180,
      publisher: "Classic Publishers",
      tags: ["classic", "fiction", "american"],
    },
    {
      title: "To Kill a Mockingbird",
      slug: "to-kill-mockingbird",
      author: "Harper Lee",
      description: "A gripping tale of racial injustice and childhood innocence.",
      shortDescription: "A gripping tale of racial injustice",
      coverImage: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400",
      price: 22.99,
      stock: 180,
      categoryId: createdCategories[1].id, // كتب إنجليزية
      featured: true,
      rating: 4.8,
      ratingCount: 15678,
      language: "en",
      pages: 281,
      publisher: "Classic Publishers",
      tags: ["classic", "fiction", "drama"],
    },
    {
      title: "1984",
      slug: "1984",
      author: "George Orwell",
      description: "A dystopian social science fiction novel about totalitarian control.",
      shortDescription: "A dystopian social science fiction",
      coverImage: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400",
      price: 18.99,
      discountPrice: 15.99,
      stock: 160,
      categoryId: createdCategories[1].id, // كتب إنجليزية
      trending: true,
      rating: 4.9,
      ratingCount: 23456,
      language: "en",
      pages: 328,
      publisher: "Classic Publishers",
      tags: ["dystopian", "fiction", "classic"],
    },
  ];

  for (const book of books) {
    const created = await prisma.book.upsert({
      where: { slug: book.slug },
      update: {},
      create: book,
    });
    console.log(`✅ Book created: ${book.title}`);
  }

  // Create sample coupon
  const coupon = await prisma.coupon.upsert({
    where: { code: "WELCOME10" },
    update: {},
    create: {
      code: "WELCOME10",
      type: "PERCENTAGE",
      value: 10,
      minPurchase: 100,
      maxDiscount: 50,
      usageLimit: 100,
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
      active: true,
    },
  });
  console.log("✅ Coupon created:", coupon.code);

  console.log("🎉 Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });


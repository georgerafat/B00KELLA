import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateBookRecommendations } from "@/lib/ai";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }

    const userId = (session.user as any).id;

    // Get user's reading history and preferences
    const [readingHistory, wishlist, reviews] = await Promise.all([
      prisma.readHistory.findMany({
        where: { userId },
        include: { book: { select: { category: { select: { name: true } } } } },
        take: 10,
      }),
      prisma.wishlistItem.findMany({
        where: { userId },
        include: { book: { select: { category: { select: { name: true } } } } },
        take: 10,
      }),
      prisma.review.findMany({
        where: { userId },
        include: { book: { select: { category: { select: { name: true } } } } },
        take: 10,
      }),
    ]);

    // Extract preferences
    const preferences = [
      ...readingHistory.map((h) => h.book.category.name),
      ...wishlist.map((w) => w.book.category.name),
      ...reviews.map((r) => r.book.category.name),
    ];

    // Get AI recommendations
    const aiRecommendations = await generateBookRecommendations(userId, preferences);

    // Find similar books from database
    const recommendedBooks = await prisma.book.findMany({
      where: {
        active: true,
        OR: [
          { title: { in: aiRecommendations } },
          { category: { name: { in: preferences } } },
        ],
      },
      take: 10,
      orderBy: { rating: "desc" },
    });

    return NextResponse.json({ books: recommendedBooks });
  } catch (error) {
    console.error("Error generating recommendations:", error);
    return NextResponse.json(
      { error: "خطأ في الخادم" },
      { status: 500 }
    );
  }
}


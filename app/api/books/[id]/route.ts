import {
  NextRequest,
  NextResponse,
} from 'next/server';

import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { clearCachePattern } from '@/lib/redis';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const book = await prisma.book.findUnique({
      where: { id },
      include: {
        category: true,
      },
    });

    if (!book) {
      return NextResponse.json({ error: "الكتاب غير موجود" }, { status: 404 });
    }

    return NextResponse.json({ book });
  } catch (error) {
    console.error("Error fetching book:", error);
    return NextResponse.json(
      { error: "خطأ في الخادم" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || ((session.user as any)?.role !== "ADMIN" && (session.user as any)?.role !== "SUPERADMIN")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { title, author, categoryId, description, shortDescription, coverImage, images, price, discountPrice, stock, publishYear, edition, language, pages, publisher, tags, featured, bestseller, trending, active } = body;

    // Check if book exists
    const existingBook = await prisma.book.findUnique({
      where: { id },
    });

    if (!existingBook) {
      return NextResponse.json({ error: "Book not found" }, { status: 404 });
    }

    // Validate category if provided
    if (categoryId) {
      const category = await prisma.category.findUnique({
        where: { id: categoryId },
      });
      if (!category) {
        return NextResponse.json(
          { error: "Category not found" },
          { status: 400 }
        );
      }
    }

    // Generate slug from title if title changed
    let slug = existingBook.slug;
    if (title && title !== existingBook.title) {
      slug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
    }

    const book = await prisma.book.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(slug && { slug }),
        ...(author && { author }),
        ...(categoryId && { categoryId }),
        ...(description !== undefined && { description }),
        ...(shortDescription !== undefined && { shortDescription }),
        ...(coverImage !== undefined && { coverImage }),
        ...(images !== undefined && { images }),
        ...(price !== undefined && { price: Number(price) }),
        ...(discountPrice !== undefined && { discountPrice: discountPrice ? Number(discountPrice) : null }),
        ...(stock !== undefined && { stock: Number(stock) }),
        ...(publishYear !== undefined && { publishYear: publishYear ? Number(publishYear) : null }),
        ...(edition !== undefined && { edition }),
        ...(language !== undefined && { language }),
        ...(pages !== undefined && { pages: pages ? Number(pages) : null }),
        ...(publisher !== undefined && { publisher }),
        ...(tags !== undefined && { tags }),
        ...(featured !== undefined && { featured: featured === true }),
        ...(bestseller !== undefined && { bestseller: bestseller === true }),
        ...(trending !== undefined && { trending: trending === true }),
        ...(active !== undefined && { active: active === true }),
      },
      include: {
        category: true,
      },
    });

    // Clear cache
    await clearCachePattern("books:*");

    return NextResponse.json(book);
  } catch (error: any) {
    console.error("Error updating book:", error);
    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "Book with this slug already exists" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || ((session.user as any)?.role !== "ADMIN" && (session.user as any)?.role !== "SUPERADMIN")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    // Check if book exists
    const book = await prisma.book.findUnique({
      where: { id },
    });

    if (!book) {
      return NextResponse.json({ error: "Book not found" }, { status: 404 });
    }

    // Delete book
    await prisma.book.delete({
      where: { id },
    });

    // Clear cache
    await clearCachePattern("books:*");

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting book:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}


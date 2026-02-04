import {
  NextRequest,
  NextResponse,
} from 'next/server';

import { prisma } from '@/lib/prisma';
import {
  getCache,
  setCache,
  clearCachePattern,
} from '@/lib/redis';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

const ITEMS_PER_PAGE = 12;

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const sort = searchParams.get("sort") || "newest";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || String(ITEMS_PER_PAGE));
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const featured = searchParams.get("featured") === "true";
    const bestseller = searchParams.get("bestseller") === "true";
    const trending = searchParams.get("trending") === "true";

    // Build cache key
    const cacheKey = `books:${category || "all"}:${search || ""}:${sort}:${page}:${limit}:${minPrice || ""}:${maxPrice || ""}:${featured}:${bestseller}:${trending}`;

    // Try to get from cache
    const cached = await getCache(cacheKey);
    if (cached) {
      return NextResponse.json(cached);
    }

    // Build where clause
    const where: any = {
      active: true,
    };

    if (category) {
      where.category = {
        slug: category,
      };
    }

    if (featured) {
      where.featured = true;
    }

    if (bestseller) {
      where.bestseller = true;
    }

    if (trending) {
      where.trending = true;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { author: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice);
      if (maxPrice) where.price.lte = parseFloat(maxPrice);
    }

    // Build orderBy
    let orderBy: any = {};
    switch (sort) {
      case "price-low":
        orderBy = { price: "asc" };
        break;
      case "price-high":
        orderBy = { price: "desc" };
        break;
      case "rating":
        orderBy = { rating: "desc" };
        break;
      case "popular":
        orderBy = { views: "desc" };
        break;
      case "bestseller":
        orderBy = { sold: "desc" };
        break;
      default:
        orderBy = { createdAt: "desc" };
    }

    // If bestseller or trending, override orderBy
    if (bestseller) {
      orderBy = { sold: "desc" };
    } else if (trending) {
      orderBy = { views: "desc" };
    }

    const itemsPerPage = limit || ITEMS_PER_PAGE;

    // Fetch books
    const [books, total] = await Promise.all([
      prisma.book.findMany({
        where,
        orderBy,
        skip: (page - 1) * itemsPerPage,
        take: itemsPerPage,
        select: {
          id: true,
          title: true,
          author: true,
          coverImage: true,
          price: true,
          discountPrice: true,
          rating: true,
          ratingCount: true,
          slug: true,
          sold: true,
          views: true,
        },
      }),
      prisma.book.count({ where }),
    ]);

    const totalPages = Math.ceil(total / itemsPerPage);

    const result = {
      books,
      total,
      totalPages,
      page,
    };

    // Cache for 5 minutes
    await setCache(cacheKey, result, 300);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching books:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || ((session.user as any)?.role !== "ADMIN" && (session.user as any)?.role !== "SUPERADMIN")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { title, author, categoryId, description, shortDescription, coverImage, images, price, discountPrice, stock, publishYear, edition, language, pages, publisher, tags, featured, bestseller, trending } = body;

    // Validation
    if (!title || !author || !price) {
      return NextResponse.json(
        { error: "Title, author, and price are required" },
        { status: 400 }
      );
    }

    // Validate category exists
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

    // Generate slug from title
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const book = await prisma.book.create({
      data: {
        title,
        slug,
        author,
        categoryId: categoryId || undefined,
        description: description || "",
        shortDescription,
        coverImage: coverImage || "",
        images: images || [],
        price: Number(price),
        discountPrice: discountPrice ? Number(discountPrice) : null,
        stock: stock ? Number(stock) : 0,
        publishYear: publishYear ? Number(publishYear) : null,
        edition,
        language: language || "en",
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

    // Clear cache
    await clearCachePattern("books:*");

    return NextResponse.json(book, { status: 201 });
  } catch (error: any) {
    console.error("Error creating book:", error);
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


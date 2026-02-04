import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCache, setCache } from "@/lib/redis";

export async function GET(request: NextRequest) {
  try {
    // Try to get from cache
    const cached = await getCache("categories:all");
    if (cached) {
      return NextResponse.json(cached);
    }

    const categories = await prisma.category.findMany({
      where: {
        parentId: null, // Only get top-level categories
      },
      orderBy: {
        name: "asc",
      },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        image: true,
      },
    });

    const result = {
      categories,
    };

    // Cache for 1 hour
    await setCache("categories:all", result, 3600);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching categories:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}


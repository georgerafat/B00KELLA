import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }

    const userId = (session.user as any).id;

    // Get all points transactions
    const transactions = await prisma.pointsTransaction.findMany({
      where: { userId },
      orderBy: {
        createdAt: "desc",
      },
      take: 50,
    });

    // Calculate total points
    const total = transactions.reduce((sum, t) => {
      if (t.type === "EARNED") {
        return sum + t.amount;
      } else {
        return sum - t.amount;
      }
    }, 0);

    return NextResponse.json({
      total: Math.max(0, total),
      transactions,
    });
  } catch (error) {
    console.error("Error fetching points:", error);
    return NextResponse.json(
      { error: "خطأ في الخادم" },
      { status: 500 }
    );
  }
}


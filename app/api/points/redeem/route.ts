import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Points to currency conversion rate
// 1 point = 5 currency units discount
const POINTS_VALUE = 5;

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const { points, orderId } = await request.json();

    if (!points || points <= 0) {
      return NextResponse.json(
        { error: "عدد النقاط غير صحيح" },
        { status: 400 }
      );
    }

    // Calculate user's total points
    const transactions = await prisma.pointsTransaction.findMany({
      where: { userId },
    });

    const totalPoints = transactions.reduce((sum, t) => {
      if (t.type === "EARNED") {
        return sum + t.amount;
      } else {
        return sum - t.amount;
      }
    }, 0);

    if (points > totalPoints) {
      return NextResponse.json(
        { error: "النقاط غير كافية" },
        { status: 400 }
      );
    }

    // Calculate discount amount
    const discountAmount = points * POINTS_VALUE;

    // Create redemption transaction
    const transaction = await prisma.pointsTransaction.create({
      data: {
        userId,
        type: "REDEEMED",
        amount: points,
        description: orderId
          ? `استبدال ${points} نقطة في طلب`
          : `استبدال ${points} نقطة`,
        orderId: orderId || null,
      },
    });

    return NextResponse.json({
      message: "تم استبدال النقاط بنجاح",
      pointsUsed: points,
      discountAmount,
      transaction,
    });
  } catch (error) {
    console.error("Error redeeming points:", error);
    return NextResponse.json(
      { error: "خطأ في الخادم" },
      { status: 500 }
    );
  }
}


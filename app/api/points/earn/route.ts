import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Calculate points earned from order total
// 1 point per 5 currency units
const POINTS_RATE = 5;

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const { orderId } = await request.json();

    if (!orderId) {
      return NextResponse.json(
        { error: "معرف الطلب مطلوب" },
        { status: 400 }
      );
    }

    // Get order
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        user: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "الطلب غير موجود" }, { status: 404 });
    }

    if (order.userId !== userId) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
    }

    // Check if points already earned for this order
    const existingTransaction = await prisma.pointsTransaction.findFirst({
      where: {
        userId,
        orderId,
        type: "EARNED",
      },
    });

    if (existingTransaction) {
      return NextResponse.json(
        { error: "تم استحقاق النقاط لهذا الطلب بالفعل" },
        { status: 400 }
      );
    }

    // Calculate points (only for paid orders)
    if (order.paymentStatus !== "PAID") {
      return NextResponse.json(
        { error: "يجب دفع الطلب أولاً" },
        { status: 400 }
      );
    }

    const pointsEarned = Math.floor(order.total / POINTS_RATE);

    if (pointsEarned <= 0) {
      return NextResponse.json(
        { error: "المبلغ غير كافٍ لكسب النقاط" },
        { status: 400 }
      );
    }

    // Create points transaction
    const transaction = await prisma.pointsTransaction.create({
      data: {
        userId,
        type: "EARNED",
        amount: pointsEarned,
        description: `نقاط من طلب #${order.orderNumber}`,
        orderId,
      },
    });

    // Update order with points earned
    await prisma.order.update({
      where: { id: orderId },
      data: { pointsEarned },
    });

    return NextResponse.json({
      message: "تم استحقاق النقاط بنجاح",
      points: pointsEarned,
      transaction,
    });
  } catch (error) {
    console.error("Error earning points:", error);
    return NextResponse.json(
      { error: "خطأ في الخادم" },
      { status: 500 }
    );
  }
}


import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateOrderNumber } from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const { addressId, paymentMethod, pointsUsed = 0, couponCode } = await request.json();

    // Get cart items
    const cartItems = await prisma.cartItem.findMany({
      where: { userId },
      include: {
        book: true,
      },
    });

    if (cartItems.length === 0) {
      return NextResponse.json(
        { error: "السلة فارغة" },
        { status: 400 }
      );
    }

    // Calculate totals
    let subtotal = cartItems.reduce(
      (sum, item) => sum + (item.book.discountPrice || item.book.price) * item.quantity,
      0
    );

    // Apply coupon if provided
    let coupon = null;
    let discount = 0;
    if (couponCode) {
      coupon = await prisma.coupon.findUnique({
        where: { code: couponCode },
      });

      if (coupon && coupon.active && coupon.usedCount < (coupon.usageLimit || Infinity)) {
        if (coupon.type === "PERCENTAGE") {
          discount = (subtotal * coupon.value) / 100;
          if (coupon.maxDiscount) {
            discount = Math.min(discount, coupon.maxDiscount);
          }
        } else {
          discount = coupon.value;
        }
        subtotal -= discount;
      }
    }

    // Apply points discount
    const pointsDiscount = pointsUsed * 5; // 1 point = 5 units
    subtotal -= pointsDiscount;

    const shipping = subtotal > 50 ? 0 : 10;
    const tax = subtotal * 0.1;
    const total = subtotal + shipping + tax;

    // Check stock availability
    for (const item of cartItems) {
      if (item.book.stock < item.quantity) {
        return NextResponse.json(
          { error: `المخزون غير كافٍ لكتاب: ${item.book.title}` },
          { status: 400 }
        );
      }
    }

    // Create order
    const order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        userId,
        addressId,
        status: paymentMethod === "cod" ? "PENDING" : "PROCESSING",
        paymentStatus: paymentMethod === "cod" ? "PENDING" : "PENDING",
        paymentMethod: paymentMethod.toUpperCase(),
        subtotal: subtotal + pointsDiscount + discount,
        tax,
        shipping,
        discount: discount,
        total,
        pointsUsed,
        couponId: coupon?.id,
        items: {
          create: cartItems.map((item) => ({
            bookId: item.bookId,
            quantity: item.quantity,
            price: item.book.discountPrice || item.book.price,
            subtotal: (item.book.discountPrice || item.book.price) * item.quantity,
          })),
        },
      },
      include: {
        items: {
          include: {
            book: true,
          },
        },
      },
    });

    // Update book stock
    for (const item of cartItems) {
      await prisma.book.update({
        where: { id: item.bookId },
        data: {
          stock: { decrement: item.quantity },
          sold: { increment: item.quantity },
        },
      });
    }

    // Redeem points if used
    if (pointsUsed > 0) {
      await prisma.pointsTransaction.create({
        data: {
          userId,
          type: "REDEEMED",
          amount: pointsUsed,
          description: `استبدال ${pointsUsed} نقطة في طلب #${order.orderNumber}`,
          orderId: order.id,
        },
      });
    }

    // Update coupon usage
    if (coupon) {
      await prisma.coupon.update({
        where: { id: coupon.id },
        data: {
          usedCount: { increment: 1 },
        },
      });
    }

    // Clear cart
    await prisma.cartItem.deleteMany({
      where: { userId },
    });

    // If payment is not COD, process payment here
    // For now, we'll just return the order
    // In production, integrate with Stripe/PayPal

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    console.error("Error creating order:", error);
    return NextResponse.json(
      { error: "خطأ في الخادم" },
      { status: 500 }
    );
  }
}


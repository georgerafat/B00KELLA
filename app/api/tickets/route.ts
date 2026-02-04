import { getServerSession } from 'next-auth';
import {
  NextRequest,
  NextResponse,
} from 'next/server';
import { z } from 'zod';

import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

const ticketSchema = z.object({
  subject: z.string().min(5),
  message: z.string().min(10),
  orderId: z.string().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const isAdmin = (session.user as any)?.role === "ADMIN" || (session.user as any)?.role === "SUPERADMIN";

    const tickets = await prisma.ticket.findMany({
      where: isAdmin ? {} : { userId },
      include: {
        user: { select: { name: true, email: true } },
        replies: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ tickets });
  } catch (error) {
    console.error("Error fetching tickets:", error);
    return NextResponse.json(
      { error: "خطأ في الخادم" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const body = await request.json();
    const validatedData = ticketSchema.parse(body);

    const ticket = await prisma.ticket.create({
      data: {
        userId,
        subject: validatedData.subject,
        message: validatedData.message,
        orderId: validatedData.orderId || null,
        priority: validatedData.priority || "MEDIUM",
      },
    });

    return NextResponse.json({ ticket }, { status: 201 });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      );
    }

    console.error("Error creating ticket:", error);
    return NextResponse.json(
      { error: "خطأ في الخادم" },
      { status: 500 }
    );
  }
}


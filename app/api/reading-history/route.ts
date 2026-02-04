import { getServerSession } from 'next-auth';
import {
  NextRequest,
  NextResponse,
} from 'next/server';

import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const searchParams = request.nextUrl.searchParams;
    const bookId = searchParams.get("bookId");

    if (!bookId) {
      return NextResponse.json(
        { error: "معرف الكتاب مطلوب" },
        { status: 400 }
      );
    }

    const history = await prisma.readHistory.findUnique({
      where: {
        userId_bookId: {
          userId,
          bookId,
        },
      },
    });

    return NextResponse.json({ history });
  } catch (error) {
    console.error("Error fetching reading history:", error);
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
    const { bookId, lastPage, progress } = await request.json();

    const history = await prisma.readHistory.upsert({
      where: {
        userId_bookId: {
          userId,
          bookId,
        },
      },
      update: {
        lastPage: lastPage || undefined,
        progress: progress || undefined,
        lastReadAt: new Date(),
        completed: progress >= 100,
      },
      create: {
        userId,
        bookId,
        lastPage: lastPage || 0,
        progress: progress || 0,
        completed: progress >= 100,
      },
    });

    return NextResponse.json({ history });
  } catch (error) {
    console.error("Error saving reading history:", error);
    return NextResponse.json(
      { error: "خطأ في الخادم" },
      { status: 500 }
    );
  }
}


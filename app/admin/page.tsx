import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { StatsCards } from "@/components/admin/stats-cards";
import { RecentOrders } from "@/components/admin/recent-orders";
import { TopBooks } from "@/components/admin/top-books";
import { SalesChart } from "@/components/admin/sales-chart";

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions);

  if (!session || ((session.user as any)?.role !== "ADMIN" && (session.user as any)?.role !== "SUPERADMIN")) {
    redirect("/");
  }

  // Fetch statistics
  const [
    totalBooks,
    totalUsers,
    totalOrders,
    totalRevenue,
    recentOrders,
    topBooks,
    salesData,
  ] = await Promise.all([
    prisma.book.count({ where: { active: true } }),
    prisma.user.count(),
    prisma.order.count(),
    prisma.order.aggregate({
      where: { paymentStatus: "PAID" },
      _sum: { total: true },
    }),
    prisma.order.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: { name: true, email: true },
        },
        items: {
          include: {
            book: {
              select: { title: true },
            },
          },
        },
      },
    }),
    prisma.book.findMany({
      take: 5,
      orderBy: { sold: "desc" },
      select: {
        id: true,
        title: true,
        author: true,
        coverImage: true,
        sold: true,
        price: true,
      },
    }),
    // Get sales data for last 30 days
    prisma.order.groupBy({
      by: ["createdAt"],
      where: {
        createdAt: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        },
        paymentStatus: "PAID",
      },
      _sum: {
        total: true,
      },
      _count: {
        id: true,
      },
    }),
  ]);

  const stats = {
    totalBooks,
    totalUsers,
    totalOrders,
    totalRevenue: totalRevenue._sum.total || 0,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">لوحة التحكم</h1>
        <p className="text-muted-foreground">نظرة عامة على المتجر</p>
      </div>

      <StatsCards stats={stats} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SalesChart data={salesData} />
        <TopBooks books={topBooks} />
      </div>

      <RecentOrders orders={recentOrders} />
    </div>
  );
}


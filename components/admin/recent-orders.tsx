"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatPrice, formatDate } from "@/lib/utils";
import Link from "next/link";
import { Eye } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface RecentOrdersProps {
  orders: Array<{
    id: string;
    orderNumber: string;
    total: number;
    status: string;
    paymentStatus: string;
    createdAt: Date;
    user: {
      name: string | null;
      email: string | null;
    };
    items: Array<{
      book: {
        title: string;
      };
      quantity: number;
    }>;
  }>;
}

export function RecentOrders({ orders }: RecentOrdersProps) {
  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      PENDING: "bg-yellow-100 text-yellow-800",
      PROCESSING: "bg-blue-100 text-blue-800",
      SHIPPED: "bg-purple-100 text-purple-800",
      DELIVERED: "bg-green-100 text-green-800",
      CANCELLED: "bg-red-100 text-red-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const getStatusText = (status: string) => {
    const texts: Record<string, string> = {
      PENDING: "قيد الانتظار",
      PROCESSING: "قيد المعالجة",
      SHIPPED: "تم الشحن",
      DELIVERED: "تم التسليم",
      CANCELLED: "ملغي",
    };
    return texts[status] || status;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>الطلبات الأخيرة</CardTitle>
          <Button variant="outline" asChild>
            <Link href="/admin/orders">عرض الكل</Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-right p-4">رقم الطلب</th>
                <th className="text-right p-4">العميل</th>
                <th className="text-right p-4">المنتجات</th>
                <th className="text-right p-4">المبلغ</th>
                <th className="text-right p-4">الحالة</th>
                <th className="text-right p-4">التاريخ</th>
                <th className="text-right p-4">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b hover:bg-muted/50">
                  <td className="p-4 font-mono text-sm">{order.orderNumber}</td>
                  <td className="p-4">
                    <div>
                      <div className="font-medium">{order.user.name || "غير معروف"}</div>
                      <div className="text-sm text-muted-foreground">{order.user.email}</div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="text-sm">
                      {order.items.slice(0, 2).map((item, idx) => (
                        <div key={idx}>
                          {item.book.title} (×{item.quantity})
                        </div>
                      ))}
                      {order.items.length > 2 && (
                        <div className="text-muted-foreground">
                          +{order.items.length - 2} أكثر
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="p-4 font-semibold">{formatPrice(order.total)}</td>
                  <td className="p-4">
                    <Select defaultValue={order.status}>
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PENDING">قيد الانتظار</SelectItem>
                        <SelectItem value="PROCESSING">قيد المعالجة</SelectItem>
                        <SelectItem value="SHIPPED">تم الشحن</SelectItem>
                        <SelectItem value="DELIVERED">تم التسليم</SelectItem>
                        <SelectItem value="CANCELLED">ملغي</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="p-4 text-sm text-muted-foreground">
                    {formatDate(order.createdAt)}
                  </td>
                  <td className="p-4">
                    <Button variant="ghost" size="icon" asChild>
                      <Link href={`/admin/orders/${order.id}`}>
                        <Eye className="h-4 w-4" />
                      </Link>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}


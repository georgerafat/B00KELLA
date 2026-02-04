"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { formatPrice } from "@/lib/utils";

interface SalesChartProps {
  data: Array<{
    createdAt: Date;
    _sum: {
      total: number | null;
    };
    _count: {
      id: number;
    };
  }>;
}

export function SalesChart({ data }: SalesChartProps) {
  // Transform data for chart
  const chartData = data.map((item) => ({
    date: new Date(item.createdAt).toLocaleDateString("ar-EG", {
      month: "short",
      day: "numeric",
    }),
    revenue: item._sum.total || 0,
    orders: item._count.id,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>الإيرادات (آخر 30 يوم)</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip
              formatter={(value: number) => formatPrice(value)}
              labelStyle={{ color: "#000" }}
            />
            <Line
              type="monotone"
              dataKey="revenue"
              stroke="#8884d8"
              strokeWidth={2}
              name="الإيرادات"
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}


"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, Users, ShoppingCart, DollarSign, TrendingUp, TrendingDown } from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface StatsCardsProps {
  stats: {
    totalBooks: number;
    totalUsers: number;
    totalOrders: number;
    totalRevenue: number;
  };
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      title: "إجمالي الكتب",
      value: stats.totalBooks.toLocaleString(),
      icon: BookOpen,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
      change: "+12%",
      trend: "up",
    },
    {
      title: "إجمالي المستخدمين",
      value: stats.totalUsers.toLocaleString(),
      icon: Users,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
      change: "+8%",
      trend: "up",
    },
    {
      title: "إجمالي الطلبات",
      value: stats.totalOrders.toLocaleString(),
      icon: ShoppingCart,
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
      change: "+15%",
      trend: "up",
    },
    {
      title: "إجمالي الإيرادات",
      value: formatPrice(stats.totalRevenue),
      icon: DollarSign,
      color: "text-orange-500",
      bgColor: "bg-orange-500/10",
      change: "+23%",
      trend: "up",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, index) => {
        const Icon = card.icon;
        const TrendIcon = card.trend === "up" ? TrendingUp : TrendingDown;
        return (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-lg ${card.bgColor}`}>
                    <Icon className={`h-6 w-6 ${card.color}`} />
                  </div>
                  <div className={`flex items-center gap-1 text-sm ${
                    card.trend === "up" ? "text-green-600" : "text-red-600"
                  }`}>
                    <TrendIcon className="h-4 w-4" />
                    <span>{card.change}</span>
                  </div>
                </div>
                <div>
                  <p className="text-2xl font-bold mb-1">{card.value}</p>
                  <p className="text-sm text-muted-foreground">{card.title}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}


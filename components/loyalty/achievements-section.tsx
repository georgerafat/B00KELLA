"use client";

import { motion } from 'framer-motion';
import { Trophy, Book, Heart, DollarSign, Users, Calendar, Sun, Pen } from 'lucide-react';
import { useState, useEffect } from 'react';

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: any;
  points: number;
  unlocked: boolean;
  condition: (user: any) => boolean;
}

export function AchievementsSection({ user }: { user: any }) {
  const [achievements, setAchievements] = useState<Achievement[]>([]);

  useEffect(() => {
    const allAchievements: Achievement[] = [
      {
        id: 'first_order',
        title: 'أول طلب',
        description: 'أكمل أول طلب في Bookella',
        icon: Trophy,
        points: 50,
        unlocked: (user?.totalOrders || 0) >= 1,
        condition: (u) => (u?.totalOrders || 0) >= 1,
      },
      {
        id: 'bookworm',
        title: 'قارئ نهم',
        description: 'اشترِ 10 كتب',
        icon: Book,
        points: 100,
        unlocked: (user?.totalOrders || 0) >= 10,
        condition: (u) => (u?.totalOrders || 0) >= 10,
      },
      {
        id: 'loyal_customer',
        title: 'عميل مخلص',
        description: 'أكمل 20 طلب',
        icon: Heart,
        points: 200,
        unlocked: (user?.totalOrders || 0) >= 20,
        condition: (u) => (u?.totalOrders || 0) >= 20,
      },
      {
        id: 'big_spender',
        title: 'مشتري كبير',
        description: 'أنفق 1000 جنيه',
        icon: DollarSign,
        points: 300,
        unlocked: (user?.totalSpent || 0) >= 1000,
        condition: (u) => (u?.totalSpent || 0) >= 1000,
      },
      {
        id: 'referral_master',
        title: 'سيد الإحالة',
        description: 'أحل 5 أصدقاء',
        icon: Users,
        points: 500,
        unlocked: (user?.referrals || 0) >= 5,
        condition: (u) => (u?.referrals || 0) >= 5,
      },
      {
        id: 'monthly_champion',
        title: 'بطل الشهر',
        description: 'أكمل 5 طلبات في شهر واحد',
        icon: Calendar,
        points: 400,
        unlocked: false, // Needs monthly calculation
        condition: () => false,
      },
      {
        id: 'early_bird',
        title: 'طائر مبكر',
        description: 'سجل في أول 100 مستخدم',
        icon: Sun,
        points: 150,
        unlocked: (user?.id || 0) <= 100,
        condition: (u) => (u?.id || 0) <= 100,
      },
      {
        id: 'reviewer',
        title: 'ناقد محترف',
        description: 'اكتب 10 تقييمات',
        icon: Pen,
        points: 250,
        unlocked: (user?.reviews || 0) >= 10,
        condition: (u) => (u?.reviews || 0) >= 10,
      },
    ];

    setAchievements(allAchievements);
  }, [user]);

  const unlockedCount = achievements.filter(a => a.unlocked).length;

  return (
    <div>
      <h3 className="text-2xl font-bold mb-6 dark:text-white">الإنجازات</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {achievements.map((achievement) => {
          const Icon = achievement.icon;
          return (
            <motion.div
              key={achievement.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.05 }}
              className={`achievement-card rounded-xl p-6 border-2 transition-all duration-300 ${
                achievement.unlocked
                  ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                  : 'border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700'
              }`}
            >
              <div className="text-center">
                <div
                  className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${
                    achievement.unlocked
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-300 dark:bg-gray-600 text-gray-500'
                  }`}
                >
                  <Icon className="h-8 w-8" />
                </div>
                <h4 className="font-bold text-lg mb-2 dark:text-white">
                  {achievement.title}
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  {achievement.description}
                </p>
                <div className="flex items-center justify-center">
                  <span className="bg-yellow-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                    +{achievement.points} نقطة
                  </span>
                  {achievement.unlocked && (
                    <span className="mr-2 text-green-500">
                      ✓
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
      <div className="mt-6 text-center">
        <p className="text-gray-600 dark:text-gray-400">
          الإنجازات المفتوحة: {unlockedCount} من {achievements.length}
        </p>
      </div>
    </div>
  );
}


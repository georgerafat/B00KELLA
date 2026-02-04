"use client";

import { motion } from 'framer-motion';
import { User, Medal, Award, Crown } from 'lucide-react';

const levels = [
  {
    name: 'جديد',
    range: '0-99 نقطة',
    discount: '5%',
    icon: User,
    color: 'border-gray-200',
    bgColor: 'bg-gray-100',
    iconColor: 'text-gray-600',
  },
  {
    name: 'برونزي',
    range: '100-299 نقطة',
    discount: '10%',
    icon: Medal,
    color: 'border-yellow-200',
    bgColor: 'bg-yellow-100',
    iconColor: 'text-yellow-600',
  },
  {
    name: 'فضي',
    range: '300-599 نقطة',
    discount: '15%',
    icon: Award,
    color: 'border-gray-300',
    bgColor: 'bg-gray-100',
    iconColor: 'text-gray-600',
  },
  {
    name: 'ذهبي',
    range: '600+ نقطة',
    discount: '20%',
    icon: Crown,
    color: 'border-yellow-400',
    bgColor: 'bg-yellow-100',
    iconColor: 'text-yellow-600',
  },
];

export function MembershipLevels({ userPoints }: { userPoints: number }) {
  const getCurrentLevel = () => {
    if (userPoints >= 600) return 3;
    if (userPoints >= 300) return 2;
    if (userPoints >= 100) return 1;
    return 0;
  };

  const currentLevel = getCurrentLevel();

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-8">
      <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 text-center">
        مستويات العضوية
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {levels.map((level, index) => {
          const Icon = level.icon;
          const isCurrent = index === currentLevel;
          return (
            <motion.div
              key={level.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.05 }}
              className={`text-center p-6 border-2 rounded-xl transition-colors ${
                isCurrent
                  ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                  : level.color
              }`}
            >
              <div
                className={`w-16 h-16 ${level.bgColor} rounded-full flex items-center justify-center mx-auto mb-4`}
              >
                <Icon className={`h-8 w-8 ${level.iconColor}`} />
              </div>
              <h4 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">
                {level.name}
                {isCurrent && (
                  <span className="ml-2 text-green-600 text-sm">(الحالي)</span>
                )}
              </h4>
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">
                {level.range}
              </p>
              <p className="text-green-600 dark:text-green-400 font-semibold mt-2">
                خصم {level.discount}
              </p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}


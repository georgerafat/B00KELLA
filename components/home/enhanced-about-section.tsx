"use client";

import { motion } from 'framer-motion';
import { BookOpen, Users, Heart, Sparkles } from 'lucide-react';

const features = [
  {
    icon: BookOpen,
    title: 'كتب متنوعة',
    description: 'كل الروايات والكتب بسعر أقل من العادي',
  },
  {
    icon: Users,
    title: 'مجتمع القراءة',
    description: 'جروب للقراءة بنوفر كل ما تحتاجه',
  },
  {
    icon: Heart,
    title: 'استعارة وبيع',
    description: 'فرصة شراء كتب بأرخص الأسعار واستعارة كتب',
  },
  {
    icon: Sparkles,
    title: 'تجربة استثنائية',
    description: 'نوفر لك تجربة قراءة استثنائية',
  },
];

export function EnhancedAboutSection() {
  return (
    <section id="about" className="py-16 bg-white dark:bg-gray-800">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white mb-4">
            احنا مين؟
          </h2>
        </motion.div>

        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="space-y-6 text-center mb-12"
          >
            <p className="text-lg text-gray-700 dark:text-gray-300">
              احنا جروب للقراءة بنوفر كل الروايات والكتب بسعر أقل من العادي - استعارة و بيع
            </p>
            <p className="text-lg text-gray-700 dark:text-gray-300">
              في جروبنا بنتيح لك فرصة شراء كتب بأرخص الأسعار واستعارة كتب كله حسب الرغبة 🤗
            </p>
            <p className="text-lg text-gray-700 dark:text-gray-300">
              📚 خدمة استعارة الكتب – وفر فلوسك واستمتع بالقراءة! 📚
            </p>
            <p className="text-lg text-gray-700 dark:text-gray-300">
              بتحب تقرأ بس مش عايز تدفع ثمن كل كتاب؟ 🤔
            </p>
            <p className="text-lg text-gray-700 dark:text-gray-300">
              بنقدم لك خدمة استعارة الكتب بأسعار مميزة ومناسبة للجميع! 💰✨
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
                  whileHover={{ scale: 1.05 }}
                  className="bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-700 dark:to-gray-600 p-6 rounded-xl text-center"
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="font-bold text-gray-800 dark:text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}


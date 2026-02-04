"use client";

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { BookOpen, Calendar, Clock } from 'lucide-react';

const rentalServices = [
  {
    title: 'في الدراسة',
    duration: 'أسبوعين',
    price: 15,
    icon: BookOpen,
    description: 'أسبوعين بـ 15 جنيه',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    title: 'في الإجازة',
    duration: '7-10 أيام',
    price: 15,
    icon: Calendar,
    description: '7-10 أيام بـ 15 جنيه',
    color: 'from-green-500 to-emerald-500',
  },
  {
    title: 'الكتب الكبيرة',
    duration: 'أسبوعين',
    price: 20,
    icon: Clock,
    description: 'أسبوعين يبدأ من 20 جنيه',
    note: '(مثل "كافكا" أو "اتعفن رعبًا")',
    color: 'from-purple-500 to-pink-500',
  },
];

export function RentalServicesSection() {
  const router = useRouter();

  const handleRentalRequest = (service: typeof rentalServices[0]) => {
    // Navigate to rental page or open modal
    router.push(`/rental?service=${service.title}&price=${service.price}`);
  };

  return (
    <section id="services" className="py-16 bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-800 dark:text-white mb-4">
            نظام الاستعارة
          </h2>
          <p className="text-center text-gray-600 dark:text-gray-400 mb-12">
            وفر فلوسك واستمتع بالقراءة مع خدمات الاستعارة المميزة
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {rentalServices.map((service, index) => {
            const Icon = service.icon;
            return (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 text-center"
              >
                <div className={`w-16 h-16 bg-gradient-to-br ${service.color} rounded-full flex items-center justify-center mx-auto mb-4`}>
                  <Icon className="h-8 w-8 text-white" />
                </div>

                <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
                  {service.title}
                </h3>

                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  {service.description}
                </p>

                {service.note && (
                  <p className="text-sm text-gray-500 dark:text-gray-500 mb-4">
                    {service.note}
                  </p>
                )}

                <div className="text-2xl font-bold text-green-600 dark:text-green-400 mb-6">
                  {service.price} جنيه
                </div>

                <Button
                  onClick={() => handleRentalRequest(service)}
                  className="w-full bg-green-600 hover:bg-green-700 text-white"
                >
                  اطلب الآن
                </Button>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-12 text-center"
        >
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            📚 خدمة استعارة الكتب – وفر فلوسك واستمتع بالقراءة! 📚
          </p>
          <p className="text-gray-600 dark:text-gray-400">
            بتحب تقرأ بس مش عايز تدفع ثمن كل كتاب؟ 🤔
          </p>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            بنقدم لك خدمة استعارة الكتب بأسعار مميزة ومناسبة للجميع! 💰✨
          </p>
        </motion.div>
      </div>
    </section>
  );
}


"use client";

import {
  useEffect,
  useState,
} from 'react';

import { motion } from 'framer-motion';
import {
  BookOpen,
  Brain,
  Code,
  Heart,
  History,
  Palette,
  TrendingUp,
} from 'lucide-react';
import Link from 'next/link';

import {
  Card,
  CardContent,
} from '@/components/ui/card';

const iconMap: { [key: string]: any } = {
  "كتب عربية": BookOpen,
  "كتب إنجليزية": TrendingUp,
  "تطوير الذات": Heart,
  "تكنولوجيا": Code,
  "أدب وشعر": Palette,
  "تاريخ": History,
  "علم النفس": Brain,
};

const colorMap: { [key: string]: string } = {
  "كتب عربية": "bg-blue-500",
  "كتب إنجليزية": "bg-green-500",
  "تطوير الذات": "bg-pink-500",
  "تكنولوجيا": "bg-purple-500",
  "أدب وشعر": "bg-indigo-500",
  "تاريخ": "bg-orange-500",
  "علم النفس": "bg-teal-500",
};

export function CategoriesSection() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories");
      if (response.ok) {
        const data = await response.json();
        setCategories(data.categories || []);
      } else {
        // Fallback to default categories if API fails
        setCategories([
          { id: "1", name: "كتب عربية", slug: "arabic" },
          { id: "2", name: "كتب إنجليزية", slug: "english" },
          { id: "3", name: "تطوير الذات", slug: "self-development" },
          { id: "4", name: "تكنولوجيا", slug: "technology" },
          { id: "5", name: "أدب وشعر", slug: "literature" },
          { id: "6", name: "تاريخ", slug: "history" },
        ]);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
      // Fallback to default categories
      setCategories([
        { id: "1", name: "كتب عربية", slug: "arabic" },
        { id: "2", name: "كتب إنجليزية", slug: "english" },
        { id: "3", name: "تطوير الذات", slug: "self-development" },
        { id: "4", name: "تكنولوجيا", slug: "technology" },
        { id: "5", name: "أدب وشعر", slug: "literature" },
        { id: "6", name: "تاريخ", slug: "history" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">جاري التحميل...</p>
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">تصفح حسب الفئة</h2>
          <p className="text-muted-foreground text-lg md:text-xl">
            اكتشف الكتب في مختلف المجالات والمواضيع
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((category, index) => {
            const Icon = iconMap[category.name] || BookOpen;
            const color = colorMap[category.name] || "bg-gray-500";
            return (
              <motion.div
                key={category.id || category.slug}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ scale: 1.05, y: -5 }}
              >
                <Link href={`/books?category=${category.slug || category.name.toLowerCase()}`}>
                  <Card className="cursor-pointer transition-all hover:shadow-lg">
                    <CardContent className="p-6 text-center">
                      <div
                        className={`${color} w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4`}
                      >
                        <Icon className="h-8 w-8 text-white" />
                      </div>
                      <h3 className="font-semibold">{category.name}</h3>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}


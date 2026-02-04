"use client";

import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

import {
  Card,
  CardContent,
} from '@/components/ui/card';

const testimonials = [
  {
    id: 1,
    name: "أحمد محمد",
    role: "قارئ نشط",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100",
    content: "خدمة ممتازة! الكتب وصلت بسرعة والجودة عالية. أنصح الجميع بالتجربة",
    rating: 5,
  },
  {
    id: 2,
    name: "سارة أحمد",
    role: "محبة للقراءة",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100",
    content: "أسعار مناسبة جداً وخدمة استعارة رائعة. وفرت علي كتير من المال",
    rating: 5,
  },
  {
    id: 3,
    name: "محمد علي",
    role: "عضو نادي قراءة",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100",
    content: "أفضل متجر كتب في مصر! التنوع كبير والأسعار معقولة",
    rating: 5,
  },
];

export function TestimonialsSection() {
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
          <h2 className="text-4xl md:text-5xl font-bold mb-4">⭐ آراء العملاء ⭐</h2>
          <p className="text-muted-foreground text-lg md:text-xl">
            انضم لآلاف القراء الراضين
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card className="h-full border-2 hover:border-primary/50 transition-all duration-300 hover:shadow-xl">
                <CardContent className="p-6">
                  <div className="flex gap-1 mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-muted-foreground mb-6 italic text-base leading-relaxed min-h-[4rem]">
                    "{testimonial.content}"
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-lg">
                      {testimonial.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-bold text-base">{testimonial.name}</div>
                      <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}


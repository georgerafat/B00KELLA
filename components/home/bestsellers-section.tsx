"use client";

import {
  useEffect,
  useState,
} from 'react';

import { motion } from 'framer-motion';
import {
  ShoppingCart,
  Star,
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import Link from 'next/link';
import toast from 'react-hot-toast';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
} from '@/components/ui/card';
import { formatPrice } from '@/lib/utils';

export function BestsellersSection() {
  const [books, setBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { data: session } = useSession();

  useEffect(() => {
    fetchBestsellers();
  }, []);

  const fetchBestsellers = async () => {
    try {
      const response = await fetch("/api/books?sort=bestseller&page=1&limit=4");
      if (response.ok) {
        const data = await response.json();
        setBooks(data.books || []);
      }
    } catch (error) {
      console.error("Error fetching bestsellers:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (bookId: string, e: React.MouseEvent) => {
    e.preventDefault();
    if (!session) {
      toast.error("يرجى تسجيل الدخول أولاً");
      return;
    }
    try {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookId, quantity: 1 }),
      });
      if (response.ok) {
        toast.success("تمت الإضافة إلى السلة");
      } else {
        toast.error("فشلت الإضافة إلى السلة");
      }
    } catch (error) {
      toast.error("حدث خطأ");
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

  if (books.length === 0) {
    return null;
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
          <h2 className="text-4xl font-bold mb-4">الأكثر مبيعاً</h2>
          <p className="text-muted-foreground text-lg">
            الكتب الأكثر شعبية هذا الشهر
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {books.map((book, index) => (
            <motion.div
              key={book.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -8 }}
            >
              <Card className="overflow-hidden group">
                <Link href={`/books/${book.id}`}>
                  <div className="relative aspect-[2/3] overflow-hidden bg-muted">
                    <Image
                      src={book.coverImage || "/placeholder-book.jpg"}
                      alt={book.title}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                </Link>
                <CardContent className="p-4">
                  <Link href={`/books/${book.id}`}>
                    <h3 className="font-semibold mb-1 line-clamp-1 hover:text-primary transition-colors">
                      {book.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-2">{book.author}</p>
                  </Link>
                  <div className="flex items-center gap-1 mb-3">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-medium">{book.rating.toFixed(1)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold">
                      {formatPrice(book.discountPrice || book.price)}
                    </span>
                    <Button 
                      size="icon"
                      onClick={(e) => handleAddToCart(book.id, e)}
                    >
                      <ShoppingCart className="h-4 w-4" />
                    </Button>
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


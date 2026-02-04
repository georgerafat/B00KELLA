"use client";

import {
  useEffect,
  useState,
} from 'react';

import { motion } from 'framer-motion';
import {
  Heart,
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

export function FeaturedBooks() {
  const [books, setBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { data: session } = useSession();

  useEffect(() => {
    fetchFeaturedBooks();
  }, []);

  const fetchFeaturedBooks = async () => {
    try {
      const response = await fetch("/api/books?featured=true&page=1&limit=8");
      if (response.ok) {
        const data = await response.json();
        setBooks(data.books || []);
      }
    } catch (error) {
      console.error("Error fetching featured books:", error);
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

  const handleAddToWishlist = async (bookId: string, e: React.MouseEvent) => {
    e.preventDefault();
    if (!session) {
      toast.error("يرجى تسجيل الدخول أولاً");
      return;
    }
    try {
      const response = await fetch("/api/user/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookId }),
      });
      if (response.ok) {
        toast.success("تمت الإضافة إلى قائمة الأمنيات");
      }
    } catch (error) {
      toast.error("حدث خطأ");
    }
  };

  if (loading) {
    return (
      <section className="py-20 bg-secondary/30">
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
    <section className="py-20 bg-secondary/30">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">الأكثر مبيعًا</h2>
          <p className="text-muted-foreground text-lg md:text-xl">
            مجموعة مختارة بعناية من أفضل الكتب
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {books.map((book, index) => (
            <motion.div
              key={book.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -8 }}
            >
              <Card className="overflow-hidden group border-2 hover:border-primary/50 transition-all duration-300 hover:shadow-xl">
                <Link href={`/books/${book.id}`}>
                  <div className="relative aspect-[2/3] overflow-hidden bg-muted">
                    <Image
                      src={book.coverImage || "/placeholder-book.jpg"}
                      alt={book.title}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    {book.discountPrice && (
                      <div className="absolute top-3 right-3 bg-destructive text-destructive-foreground px-3 py-1.5 rounded-full text-sm font-bold shadow-lg">
                        {Math.round(((book.price - book.discountPrice) / book.price) * 100)}% خصم
                      </div>
                    )}
                  </div>
                </Link>
                <CardContent className="p-5">
                  <Link href={`/books/${book.id}`}>
                    <h3 className="font-bold text-lg mb-1 line-clamp-2 hover:text-primary transition-colors min-h-[3.5rem]">
                      {book.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-3">{book.author}</p>
                  </Link>
                  <div className="flex items-center gap-1 mb-4">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < Math.floor(book.rating)
                              ? "fill-yellow-400 text-yellow-400"
                              : "fill-gray-200 text-gray-200 dark:fill-gray-700 dark:text-gray-700"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm font-medium ml-1">{book.rating.toFixed(1)}</span>
                    <span className="text-xs text-muted-foreground">
                      ({book.ratingCount || 0})
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      {book.discountPrice ? (
                        <div>
                          <span className="text-xl font-bold text-primary">
                            {formatPrice(book.discountPrice)} جنيه
                          </span>
                          <span className="text-sm text-muted-foreground line-through ml-2 block">
                            {formatPrice(book.price)} جنيه
                          </span>
                        </div>
                      ) : (
                        <span className="text-xl font-bold text-primary">
                          {formatPrice(book.price)} جنيه
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        size="icon" 
                        variant="ghost"
                        className="hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                        onClick={(e) => handleAddToWishlist(book.id, e)}
                      >
                        <Heart className="h-5 w-5" />
                      </Button>
                      <Button 
                        size="icon"
                        className="hover:scale-110 transition-transform duration-300"
                        onClick={(e) => handleAddToCart(book.id, e)}
                      >
                        <ShoppingCart className="h-5 w-5" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="text-center mt-12"
        >
          <Button size="lg" variant="outline" asChild className="px-8 h-12 text-base font-semibold">
            <Link href="/books">عرض جميع الكتب</Link>
          </Button>
        </motion.div>
      </div>
    </section>
  );
}


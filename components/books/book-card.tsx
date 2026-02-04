"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Star, ShoppingCart, Heart } from "lucide-react";
import { formatPrice, calculateDiscount } from "@/lib/utils";
import { useState } from "react";
import toast from "react-hot-toast";

interface BookCardProps {
  book: {
    id: string;
    title: string;
    author: string;
    coverImage: string;
    price: number;
    discountPrice?: number | null;
    rating: number;
    ratingCount: number;
  };
}

export function BookCard({ book }: BookCardProps) {
  const [isWishlisted, setIsWishlisted] = useState(false);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // TODO: Implement add to cart
    toast.success("Added to cart!");
  };

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // TODO: Implement wishlist toggle
    setIsWishlisted(!isWishlisted);
    toast.success(isWishlisted ? "Removed from wishlist" : "Added to wishlist");
  };

  return (
    <motion.div
      whileHover={{ y: -8 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="overflow-hidden group h-full flex flex-col">
        <Link href={`/books/${book.id}`}>
          <div className="relative aspect-[2/3] overflow-hidden bg-muted">
            <Image
              src={book.coverImage || "/placeholder-book.jpg"}
              alt={book.title}
              fill
              className="object-cover group-hover:scale-110 transition-transform duration-300"
            />
            {book.discountPrice && (
              <div className="absolute top-2 right-2 bg-destructive text-destructive-foreground px-2 py-1 rounded text-sm font-semibold">
                {calculateDiscount(book.price, book.discountPrice)}% OFF
              </div>
            )}
          </div>
        </Link>
        <CardContent className="p-4 flex-1 flex flex-col">
          <Link href={`/books/${book.id}`}>
            <h3 className="font-semibold mb-1 line-clamp-2 hover:text-primary transition-colors">
              {book.title}
            </h3>
            <p className="text-sm text-muted-foreground mb-2">{book.author}</p>
          </Link>
          <div className="flex items-center gap-1 mb-3">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span className="text-sm font-medium">{book.rating.toFixed(1)}</span>
            <span className="text-xs text-muted-foreground">
              ({book.ratingCount.toLocaleString()})
            </span>
          </div>
          <div className="flex items-center justify-between mt-auto">
            <div>
              {book.discountPrice ? (
                <div>
                  <span className="text-lg font-bold">{formatPrice(book.discountPrice)}</span>
                  <span className="text-sm text-muted-foreground line-through ml-2">
                    {formatPrice(book.price)}
                  </span>
                </div>
              ) : (
                <span className="text-lg font-bold">{formatPrice(book.price)}</span>
              )}
            </div>
            <div className="flex gap-2">
              <Button
                size="icon"
                variant="ghost"
                onClick={handleToggleWishlist}
              >
                <Heart
                  className={`h-4 w-4 ${isWishlisted ? "fill-red-500 text-red-500" : ""}`}
                />
              </Button>
              <Button size="icon" onClick={handleAddToCart}>
                <ShoppingCart className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}


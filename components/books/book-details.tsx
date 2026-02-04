"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Star, ShoppingCart, Heart, BookOpen, Share2 } from "lucide-react";
import { formatPrice, calculateDiscount } from "@/lib/utils";
import { useState } from "react";
import toast from "react-hot-toast";
import Link from "next/link";

interface BookDetailsProps {
  book: {
    id: string;
    title: string;
    author: string;
    description: string;
    coverImage: string;
    price: number;
    discountPrice?: number | null;
    rating: number;
    ratingCount: number;
    stock: number;
    pages?: number | null;
    publishYear?: number | null;
    publisher?: string | null;
    isbn?: string | null;
    category: {
      name: string;
      slug: string;
    };
    pdfUrl?: string | null;
    epubUrl?: string | null;
  };
}

export function BookDetails({ book }: BookDetailsProps) {
  const [isWishlisted, setIsWishlisted] = useState(false);

  const handleAddToCart = () => {
    // TODO: Implement add to cart
    toast.success("Added to cart!");
  };

  const handleToggleWishlist = () => {
    setIsWishlisted(!isWishlisted);
    toast.success(isWishlisted ? "Removed from wishlist" : "Added to wishlist");
  };

  const handleReadNow = () => {
    if (book.pdfUrl) {
      window.open(`/reader/${book.id}?type=pdf`, "_blank");
    } else if (book.epubUrl) {
      window.open(`/reader/${book.id}?type=epub`, "_blank");
    } else {
      toast.error("This book is not available for reading");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
      {/* Book Cover */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="relative aspect-[2/3] max-w-md mx-auto lg:mx-0"
      >
        <Image
          src={book.coverImage || "/placeholder-book.jpg"}
          alt={book.title}
          fill
          className="object-cover rounded-lg shadow-lg"
        />
        {book.discountPrice && (
          <div className="absolute top-4 right-4 bg-destructive text-destructive-foreground px-3 py-1 rounded-full text-sm font-semibold">
            {calculateDiscount(book.price, book.discountPrice)}% OFF
          </div>
        )}
      </motion.div>

      {/* Book Info */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="space-y-6"
      >
        <div>
          <Link
            href={`/categories/${book.category.slug}`}
            className="text-sm text-primary hover:underline mb-2 inline-block"
          >
            {book.category.name}
          </Link>
          <h1 className="text-4xl font-bold mb-2">{book.title}</h1>
          <p className="text-xl text-muted-foreground mb-4">by {book.author}</p>

          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center gap-2">
              <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
              <span className="text-lg font-semibold">{book.rating.toFixed(1)}</span>
              <span className="text-muted-foreground">
                ({book.ratingCount.toLocaleString()} reviews)
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-3xl font-bold">
            {book.discountPrice ? (
              <div>
                <span>{formatPrice(book.discountPrice)}</span>
                <span className="text-lg text-muted-foreground line-through ml-3">
                  {formatPrice(book.price)}
                </span>
              </div>
            ) : (
              formatPrice(book.price)
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {book.stock > 0 ? (
              <span className="text-green-600">In Stock ({book.stock} available)</span>
            ) : (
              <span className="text-red-600">Out of Stock</span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-4">
          <Button size="lg" onClick={handleAddToCart} disabled={book.stock === 0}>
            <ShoppingCart className="mr-2 h-5 w-5" />
            Add to Cart
          </Button>
          {(book.pdfUrl || book.epubUrl) && (
            <Button size="lg" variant="outline" onClick={handleReadNow}>
              <BookOpen className="mr-2 h-5 w-5" />
              Read Now
            </Button>
          )}
          <Button size="lg" variant="ghost" onClick={handleToggleWishlist}>
            <Heart className={`h-5 w-5 ${isWishlisted ? "fill-red-500 text-red-500" : ""}`} />
          </Button>
          <Button size="lg" variant="ghost">
            <Share2 className="h-5 w-5" />
          </Button>
        </div>

        {/* Book Details */}
        <Card>
          <CardContent className="p-6">
            <h3 className="font-semibold mb-4">Book Details</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              {book.isbn && (
                <div>
                  <span className="text-muted-foreground">ISBN:</span>
                  <span className="ml-2">{book.isbn}</span>
                </div>
              )}
              {book.pages && (
                <div>
                  <span className="text-muted-foreground">Pages:</span>
                  <span className="ml-2">{book.pages}</span>
                </div>
              )}
              {book.publishYear && (
                <div>
                  <span className="text-muted-foreground">Published:</span>
                  <span className="ml-2">{book.publishYear}</span>
                </div>
              )}
              {book.publisher && (
                <div>
                  <span className="text-muted-foreground">Publisher:</span>
                  <span className="ml-2">{book.publisher}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Description */}
        <Card>
          <CardContent className="p-6">
            <h3 className="font-semibold mb-4">Description</h3>
            <p className="text-muted-foreground whitespace-pre-line">{book.description}</p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}


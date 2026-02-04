"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import { formatPrice } from "@/lib/utils";
import Link from "next/link";

interface TopBooksProps {
  books: Array<{
    id: string;
    title: string;
    author: string;
    coverImage: string | null;
    sold: number;
    price: number;
  }>;
}

export function TopBooks({ books }: TopBooksProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>أكثر الكتب مبيعاً</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {books.map((book, index) => (
            <Link
              key={book.id}
              href={`/admin/books/${book.id}`}
              className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted transition-colors"
            >
              <div className="text-2xl font-bold text-muted-foreground w-8">
                {index + 1}
              </div>
              <div className="relative w-16 h-24 bg-muted rounded overflow-hidden flex-shrink-0">
                {book.coverImage && (
                  <Image
                    src={book.coverImage}
                    alt={book.title}
                    fill
                    className="object-cover"
                  />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold truncate">{book.title}</h4>
                <p className="text-sm text-muted-foreground truncate">{book.author}</p>
                <div className="flex items-center gap-4 mt-1">
                  <span className="text-sm font-medium">{formatPrice(book.price)}</span>
                  <span className="text-sm text-muted-foreground">
                    {book.sold} مبيعة
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}


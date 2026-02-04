"use client";

import { useEffect, useState } from "react";
import { BookCard } from "./book-card";
import { Skeleton } from "@/components/ui/skeleton";

interface BookGridProps {
  category?: string;
  search?: string;
  sort?: string;
  page?: number;
}

export function BookGrid({ category, search, sort = "newest", page = 1 }: BookGridProps) {
  const [books, setBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    async function fetchBooks() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (category) params.append("category", category);
        if (search) params.append("search", search);
        params.append("sort", sort);
        params.append("page", page.toString());

        const response = await fetch(`/api/books?${params.toString()}`);
        const data = await response.json();

        setBooks(data.books || []);
        setTotalPages(data.totalPages || 1);
      } catch (error) {
        console.error("Error fetching books:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchBooks();
  }, [category, search, sort, page]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => (
          <Skeleton key={i} className="aspect-[2/3] w-full" />
        ))}
      </div>
    );
  }

  if (books.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground text-lg">No books found</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {books.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
      {/* Pagination would go here */}
    </>
  );
}


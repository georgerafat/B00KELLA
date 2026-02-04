"use client";

import { BookCard } from "./book-card";

interface RelatedBooksProps {
  books: any[];
}

export function RelatedBooks({ books }: RelatedBooksProps) {
  if (books.length === 0) return null;

  return (
    <section className="mb-12">
      <h2 className="text-2xl font-bold mb-6">Related Books</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {books.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
    </section>
  );
}


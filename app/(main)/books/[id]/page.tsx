import { notFound } from 'next/navigation';

import { BookDetails } from '@/components/books/book-details';
import { RelatedBooks } from '@/components/books/related-books';
import { ReviewsSection } from '@/components/books/reviews-section';
import { prisma } from '@/lib/prisma';

export default async function BookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const book = await prisma.book.findUnique({
    where: { id },
    include: {
      category: true,
      vendor: {
        select: {
          id: true,
          name: true,
        },
      },
      reviews: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              avatar: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        take: 10,
      },
    },
  });

  if (!book) {
    notFound();
  }

  // Increment view count
  await prisma.book.update({
    where: { id: book.id },
    data: { views: { increment: 1 } },
  });

  // Get related books
  const relatedBooks = await prisma.book.findMany({
    where: {
      categoryId: book.categoryId,
      id: { not: book.id },
      active: true,
    },
    take: 4,
    orderBy: {
      rating: "desc",
    },
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <BookDetails book={book} />
      <RelatedBooks books={relatedBooks} />
      <ReviewsSection bookId={book.id} reviews={book.reviews} />
    </div>
  );
}


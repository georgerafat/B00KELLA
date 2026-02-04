import { BookFilters } from '@/components/books/book-filters';
import { BookGrid } from '@/components/books/book-grid';

export default async function BooksPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolvedSearchParams = await searchParams;
  const category = typeof resolvedSearchParams.category === "string" ? resolvedSearchParams.category : undefined;
  const search = typeof resolvedSearchParams.search === "string" ? resolvedSearchParams.search : undefined;
  const sort = typeof resolvedSearchParams.sort === "string" ? resolvedSearchParams.sort : "newest";
  const page = typeof resolvedSearchParams.page === "string" ? parseInt(resolvedSearchParams.page) : 1;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">All Books</h1>
        <p className="text-muted-foreground">
          Discover our complete collection of books
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="lg:w-64 flex-shrink-0">
          <BookFilters />
        </aside>
        <main className="flex-1">
          <BookGrid
            category={category}
            search={search}
            sort={sort}
            page={page}
          />
        </main>
      </div>
    </div>
  );
}


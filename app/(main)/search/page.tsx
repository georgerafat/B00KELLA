import { BookGrid } from '@/components/books/book-grid';

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolvedSearchParams = await searchParams;
  const query = typeof resolvedSearchParams.q === "string" ? resolvedSearchParams.q : "";

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">
          {query ? `Search Results for "${query}"` : "Search Books"}
        </h1>
        {query && (
          <p className="text-muted-foreground">
            Find your next great read
          </p>
        )}
      </div>

      {query ? (
        <BookGrid search={query} />
      ) : (
        <div className="text-center py-12">
          <p className="text-muted-foreground text-lg">
            Enter a search term to find books
          </p>
        </div>
      )}
    </div>
  );
}


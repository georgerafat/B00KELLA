import { prisma } from "@/lib/prisma";
import { BooksTable } from "@/components/admin/books-table";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";

export default async function AdminBooksPage() {
  const books = await prisma.book.findMany({
    include: {
      category: {
        select: { name: true },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">إدارة الكتب</h1>
          <p className="text-muted-foreground">عرض وإدارة جميع الكتب</p>
        </div>
        <Button asChild>
          <Link href="/admin/books/new">
            <Plus className="h-4 w-4 mr-2" />
            إضافة كتاب جديد
          </Link>
        </Button>
      </div>

      <BooksTable books={books} />
    </div>
  );
}


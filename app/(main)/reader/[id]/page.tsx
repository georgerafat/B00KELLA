"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, Bookmark, Highlighter, FileText, Moon, Sun } from "lucide-react";
import { PDFReader } from "@/components/reader/pdf-reader";
import { EPUBReader } from "@/components/reader/epub-reader";
import { HighlightsPanel } from "@/components/reader/highlights-panel";
import { NotesPanel } from "@/components/reader/notes-panel";

export default function ReaderPage() {
  const params = useParams();
  const { data: session } = useSession();
  const [book, setBook] = useState<any>(null);
  const [type, setType] = useState<"pdf" | "epub">("pdf");
  const [darkMode, setDarkMode] = useState(false);
  const [showHighlights, setShowHighlights] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    fetchBook();
  }, [params.id]);

  const fetchBook = async () => {
    try {
      const response = await fetch(`/api/books/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setBook(data.book);
        if (data.book.pdfUrl) {
          setType("pdf");
        } else if (data.book.epubUrl) {
          setType("epub");
        }
      }
    } catch (error) {
      console.error("Error fetching book:", error);
    }
  };

  if (!book) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${darkMode ? "dark bg-gray-900" : "bg-white"}`}>
      {/* Toolbar */}
      <div className="sticky top-0 z-50 bg-background border-b p-4">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="font-semibold truncate max-w-md">{book.title}</h1>
            <span className="text-sm text-muted-foreground">صفحة {currentPage}</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDarkMode(!darkMode)}
            >
              {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowHighlights(!showHighlights)}
            >
              <Highlighter className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowNotes(!showNotes)}
            >
              <FileText className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon">
              <Bookmark className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>

      <div className="flex h-[calc(100vh-80px)]">
        {/* Reader */}
        <div className="flex-1 overflow-auto">
          {type === "pdf" && book.pdfUrl ? (
            <PDFReader
              url={book.pdfUrl}
              bookId={book.id}
              userId={(session?.user as any)?.id}
              onPageChange={setCurrentPage}
            />
          ) : type === "epub" && book.epubUrl ? (
            <EPUBReader
              url={book.epubUrl}
              bookId={book.id}
              userId={(session?.user as any)?.id}
              onPageChange={setCurrentPage}
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <Card>
                <CardContent className="p-12 text-center">
                  <BookOpen className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">الكتاب غير متاح للقراءة</p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Side Panels */}
        {showHighlights && (
          <div className="w-80 border-l bg-background overflow-y-auto">
            <HighlightsPanel bookId={book.id} userId={(session?.user as any)?.id} />
          </div>
        )}
        {showNotes && (
          <div className="w-80 border-l bg-background overflow-y-auto">
            <NotesPanel bookId={book.id} userId={(session?.user as any)?.id} />
          </div>
        )}
      </div>
    </div>
  );
}


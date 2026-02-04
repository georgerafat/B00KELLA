"use client";

import { useEffect, useRef, useState } from "react";
import ePub from "epubjs";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface EPUBReaderProps {
  url: string;
  bookId: string;
  userId: string;
  onPageChange: (page: number) => void;
}

export function EPUBReader({ url, bookId, userId, onPageChange }: EPUBReaderProps) {
  const viewerRef = useRef<HTMLDivElement>(null);
  const [book, setBook] = useState<any>(null);
  const [rendition, setRendition] = useState<any>(null);
  const [currentLocation, setCurrentLocation] = useState<any>(null);

  useEffect(() => {
    if (url && viewerRef.current) {
      const bookInstance = ePub(url);
      setBook(bookInstance);

      const renditionInstance = bookInstance.renderTo(viewerRef.current, {
        width: "100%",
        height: "100%",
        spread: "none",
      });

      setRendition(renditionInstance);

      // Load last position
      loadLastPosition(bookInstance, renditionInstance);

      // Save progress on location change
      renditionInstance.on("relocated", (location: any) => {
        setCurrentLocation(location);
        saveProgress(location);
      });

      return () => {
        if (renditionInstance) {
          renditionInstance.destroy();
        }
      };
    }
  }, [url]);

  const loadLastPosition = async (bookInstance: any, renditionInstance: any) => {
    try {
      const response = await fetch(`/api/reading-history?bookId=${bookId}`);
      if (response.ok) {
        const data = await response.json();
        if (data.history?.location) {
          const location = bookInstance.locations.percentageToCfi(
            data.history.progress / 100
          );
          renditionInstance.display(location);
        }
      }
    } catch (error) {
      console.error("Error loading last position:", error);
    }
  };

  const saveProgress = async (location: any) => {
    try {
      if (book && location) {
        const progress = await book.locations.percentageFromCfi(location.start.cfi);
        onPageChange(Math.round(progress * 100));

        await fetch("/api/reading-history", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bookId,
            location: location.start.cfi,
            progress: progress * 100,
          }),
        });
      }
    } catch (error) {
      console.error("Error saving progress:", error);
    }
  };

  const goToPrevPage = () => {
    if (rendition) {
      rendition.prev();
    }
  };

  const goToNextPage = () => {
    if (rendition) {
      rendition.next();
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-auto p-8 bg-gray-50 dark:bg-gray-900">
        <div ref={viewerRef} className="max-w-4xl mx-auto min-h-full" />
      </div>

      {/* Controls */}
      <div className="bg-background border-t p-4">
        <div className="flex items-center justify-center gap-4">
          <Button variant="outline" size="icon" onClick={goToPrevPage}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm">الكتاب الإلكتروني</span>
          <Button variant="outline" size="icon" onClick={goToNextPage}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}


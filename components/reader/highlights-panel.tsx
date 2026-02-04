"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface HighlightsPanelProps {
  bookId: string;
  userId: string;
}

export function HighlightsPanel({ bookId, userId }: HighlightsPanelProps) {
  const [highlights, setHighlights] = useState<any[]>([]);

  useEffect(() => {
    fetchHighlights();
  }, [bookId]);

  const fetchHighlights = async () => {
    try {
      const response = await fetch(`/api/highlights?bookId=${bookId}`);
      if (response.ok) {
        const data = await response.json();
        setHighlights(data.highlights || []);
      }
    } catch (error) {
      console.error("Error fetching highlights:", error);
    }
  };

  const deleteHighlight = async (id: string) => {
    try {
      const response = await fetch(`/api/highlights/${id}`, {
        method: "DELETE",
      });
      if (response.ok) {
        fetchHighlights();
      }
    } catch (error) {
      console.error("Error deleting highlight:", error);
    }
  };

  return (
    <div className="p-4 space-y-4">
      <h3 className="font-semibold text-lg mb-4">التظليلات</h3>
      {highlights.length === 0 ? (
        <p className="text-muted-foreground text-sm">لا توجد تظليلات</p>
      ) : (
        highlights.map((highlight) => (
          <Card key={highlight.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <p className="text-sm mb-2">{highlight.text}</p>
                  {highlight.note && (
                    <p className="text-xs text-muted-foreground italic">
                      {highlight.note}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground mt-2">
                    {formatDate(highlight.createdAt)}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => deleteHighlight(highlight.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}


"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, Plus } from "lucide-react";
import { formatDate } from "@/lib/utils";
import toast from "react-hot-toast";

interface NotesPanelProps {
  bookId: string;
  userId: string;
}

export function NotesPanel({ bookId, userId }: NotesPanelProps) {
  const [notes, setNotes] = useState<any[]>([]);
  const [newNote, setNewNote] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchNotes();
  }, [bookId]);

  const fetchNotes = async () => {
    try {
      const response = await fetch(`/api/notes?bookId=${bookId}`);
      if (response.ok) {
        const data = await response.json();
        setNotes(data.notes || []);
      }
    } catch (error) {
      console.error("Error fetching notes:", error);
    }
  };

  const addNote = async () => {
    if (!newNote.trim()) return;

    try {
      const response = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookId,
          page,
          content: newNote,
        }),
      });

      if (response.ok) {
        setNewNote("");
        fetchNotes();
        toast.success("تم إضافة الملاحظة");
      }
    } catch (error) {
      toast.error("فشل إضافة الملاحظة");
    }
  };

  const deleteNote = async (id: string) => {
    try {
      const response = await fetch(`/api/notes/${id}`, {
        method: "DELETE",
      });
      if (response.ok) {
        fetchNotes();
      }
    } catch (error) {
      console.error("Error deleting note:", error);
    }
  };

  return (
    <div className="p-4 space-y-4">
      <h3 className="font-semibold text-lg mb-4">الملاحظات</h3>

      {/* Add Note Form */}
      <Card>
        <CardContent className="p-4 space-y-2">
          <Input
            type="number"
            placeholder="رقم الصفحة"
            value={page}
            onChange={(e) => setPage(parseInt(e.target.value) || 1)}
            min="1"
          />
          <div className="flex gap-2">
            <Input
              placeholder="اكتب ملاحظة..."
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
            />
            <Button size="icon" onClick={addNote}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Notes List */}
      {notes.length === 0 ? (
        <p className="text-muted-foreground text-sm">لا توجد ملاحظات</p>
      ) : (
        notes.map((note) => (
          <Card key={note.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  {note.page && (
                    <p className="text-xs text-muted-foreground mb-1">
                      صفحة {note.page}
                    </p>
                  )}
                  <p className="text-sm mb-2">{note.content}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(note.createdAt)}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => deleteNote(note.id)}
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


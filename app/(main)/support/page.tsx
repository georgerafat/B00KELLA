"use client";

import {
  useEffect,
  useState,
} from 'react';

import toast from 'react-hot-toast';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatDate } from '@/lib/utils';

export default function SupportPage() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    subject: "",
    message: "",
    priority: "MEDIUM",
  });

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const response = await fetch("/api/tickets");
      if (response.ok) {
        const data = await response.json();
        setTickets(data.tickets || []);
      }
    } catch (error) {
      console.error("Error fetching tickets:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        toast.success("تم إنشاء التذكرة بنجاح");
        setShowForm(false);
        setFormData({ subject: "", message: "", priority: "MEDIUM" });
        fetchTickets();
      } else {
        throw new Error("فشل إنشاء التذكرة");
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء إنشاء التذكرة");
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-4xl font-bold">الدعم الفني</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? "إلغاء" : "تذكرة جديدة"}
        </Button>
      </div>

      {showForm && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>إنشاء تذكرة جديدة</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>الموضوع</Label>
                <Input
                  value={formData.subject}
                  onChange={(e) =>
                    setFormData({ ...formData, subject: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <Label htmlFor="message">الرسالة</Label>
                <textarea
                  id="message"
                  className="w-full min-h-[150px] p-3 border rounded-md"
                  value={formData.message}
                  onChange={(e) =>
                    setFormData({ ...formData, message: e.target.value })
                  }
                  required
                  placeholder="اكتب رسالتك هنا"
                  title="الرسالة"
                />
              </div>
              <Button type="submit">إرسال</Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {tickets.map((ticket) => (
          <Card key={ticket.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{ticket.subject}</CardTitle>
                <span
                  className={`px-3 py-1 rounded-full text-xs ${
                    ticket.status === "RESOLVED"
                      ? "bg-green-100 text-green-800"
                      : ticket.status === "IN_PROGRESS"
                      ? "bg-blue-100 text-blue-800"
                      : "bg-yellow-100 text-yellow-800"
                  }`}
                >
                  {ticket.status}
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">{ticket.message}</p>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span>{formatDate(ticket.createdAt)}</span>
                <span>الأولوية: {ticket.priority}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}


"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Star } from "lucide-react";
import Image from "next/image";
import { formatDate } from "@/lib/utils";

interface ReviewsSectionProps {
  bookId: string;
  reviews: Array<{
    id: string;
    rating: number;
    title?: string | null;
    comment: string;
    createdAt: Date;
    user: {
      id: string;
      name: string | null;
      avatar: string | null;
    };
  }>;
}

export function ReviewsSection({ bookId, reviews }: ReviewsSectionProps) {
  return (
    <section>
      <h2 className="text-2xl font-bold mb-6">Reviews</h2>
      {reviews.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center text-muted-foreground">
            No reviews yet. Be the first to review this book!
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <Card key={review.id}>
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <Image
                    src={review.user.avatar || "/placeholder-avatar.jpg"}
                    alt={review.user.name || "User"}
                    width={40}
                    height={40}
                    className="rounded-full"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <div className="font-semibold">{review.user.name || "Anonymous"}</div>
                        <div className="text-sm text-muted-foreground">
                          {formatDate(review.createdAt)}
                        </div>
                      </div>
                      <div className="flex gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < review.rating
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-muted-foreground"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    {review.title && (
                      <h4 className="font-semibold mb-2">{review.title}</h4>
                    )}
                    <p className="text-muted-foreground">{review.comment}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}


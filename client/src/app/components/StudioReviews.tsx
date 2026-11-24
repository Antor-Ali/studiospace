
"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface Review {
  _id: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export default function StudioReviews({
  studioId,
}: {
  studioId: string;
}) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const response = await fetch(
          `${API_URL}/reviews/studio/${studioId}`
        );

        if (!response.ok) {
          throw new Error("Could not load reviews.");
        }

        const data = await response.json();
        setReviews(data.reviews || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, [studioId]);

  return (
    <section className="mt-10">
      <h2 className="mb-5 text-2xl font-bold text-gray-900 dark:text-white">
        Customer Reviews
      </h2>

      {loading ? (
        <p className="text-gray-500">Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <p className="rounded-xl bg-gray-50 p-5 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
          No reviews yet. Be the first to share your experience!
        </p>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <article
              key={review._id}
              className="rounded-xl border border-gray-200 p-5 dark:border-gray-700"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  {review.userName}
                </h3>

                <span className="text-sm text-gray-500">
                  {new Date(review.createdAt).toLocaleDateString()}
                </span>
              </div>

              <div className="my-2 flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((value) => (
                  <Star
                    key={value}
                    size={16}
                    className={
                      value <= review.rating
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }
                  />
                ))}
              </div>

              <p className="text-sm leading-6 text-gray-600 dark:text-gray-300">
                {review.comment}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

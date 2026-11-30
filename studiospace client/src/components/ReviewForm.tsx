
"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function ReviewForm({
  bookingId,
}: {
  bookingId: string;
}) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!comment.trim()) {
      toast.error("Please write a review.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(`${API_URL}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          bookingId,
          rating,
          comment: comment.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not submit review.");
      }

      toast.success("Your review was submitted!");
      setSubmitted(true);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <p className="mt-3 text-sm font-medium text-green-600">
        Thank you! Your review has been submitted.
      </p>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 rounded-xl border border-gray-200 p-4 dark:border-gray-700"
    >
      <h3 className="mb-3 font-semibold text-gray-900 dark:text-white">
        Review this studio
      </h3>

      <div className="mb-3 flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setRating(value)}
            aria-label={`Rate ${value} out of 5 stars`}
            className="p-1"
          >
            <Star
              size={24}
              className={
                value <= rating
                  ? "fill-yellow-400 text-yellow-400"
                  : "text-gray-300"
              }
            />
          </button>
        ))}
        <span className="ml-2 text-sm text-gray-600 dark:text-gray-300">
          {rating}/5
        </span>
      </div>

      <textarea
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        placeholder="Share your experience..."
        rows={4}
        maxLength={1000}
        required
        className="w-full rounded-lg border border-gray-300 p-3 text-sm text-gray-900 outline-none focus:border-indigo-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
      />

      <div className="mt-3 flex items-center justify-between">
        <span className="text-xs text-gray-500">
          {comment.length}/1000 characters
        </span>

        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {submitting ? "Submitting..." : "Submit Review"}
        </button>
      </div>
    </form>
  );
}

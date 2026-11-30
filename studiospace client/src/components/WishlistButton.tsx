"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

interface WishlistButtonProps {
  studioId: string;
  /** Optional shared state so multiple cards stay in sync. */
  initialSaved?: boolean;
  onToggle?: (studioId: string, saved: boolean) => void;
  className?: string;
}

/**
 * Heart icon that saves/removes a studio in the user's MongoDB wishlist.
 * Requires a logged-in user (HTTPOnly cookie session).
 */
export default function WishlistButton({
  studioId,
  initialSaved = false,
  onToggle,
  className = "",
}: WishlistButtonProps) {
  const { user, loading } = useAuth();
  const [saved, setSaved] = useState(initialSaved);
  const [busy, setBusy] = useState(false);

  const handleClick = async () => {
    if (loading) return;

    if (!user) {
      toast.error("Please log in to save studios.");
      return;
    }

    if (busy) return;

    const previous = saved;
    setSaved(!previous); // optimistic update

    try {
      setBusy(true);

      const response = await fetch(`${API_URL}/wishlist/${studioId}`, {
        method: "POST",
        credentials: "include",
      });

      const data = await response.json().catch(() => ({}));

      if (response.status === 401) {
        setSaved(previous);
        toast.error("Please log in to save studios.");
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Could not update your wishlist.");
      }

      setSaved(data.saved);
      onToggle?.(studioId, data.saved);
      toast.success(data.message);
    } catch (error) {
      setSaved(previous);
      toast.error(
        error instanceof Error ? error.message : "Could not update your wishlist."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      aria-pressed={saved}
      aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
      className={`flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm transition hover:scale-110 disabled:opacity-60 ${className}`}
    >
      <Heart
        size={18}
        className={
          saved
            ? "fill-red-500 text-red-500"
            : "text-gray-600 group-hover:text-red-500"
        }
      />
    </button>
  );
}

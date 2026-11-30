
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  Clock,
  MapPin,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/app/components/Navbar";
import { useAuth } from "@/context/AuthContext";
import ReviewForm from "@/components/ReviewForm";
import InvoiceButton from "@/components/InvoiceButton";
import EmptyState from "@/app/components/EmptyState";

interface Booking {
  _id: string;
  studioId: string;
  studioTitle: string;
  studioImage: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  totalHours: number;
  totalPrice: number;
  securityDeposit: number;
  status: "Pending" | "Confirmed" | "Completed" | "Cancelled";
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

export default function MyBookingsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const fetchBookings = useCallback(async () => {
    try {
      // No synchronous setState here: `loading` already starts as true, and
      // this callback is invoked from an effect (callers that want the
      // loading skeleton set it themselves before calling).
      const response = await fetch(`${API_URL}/bookings/mine`, {
        credentials: "include",
      });

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to load your bookings.");
      }

      const data = await response.json();
      setBookings(data.bookings || []);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.push("/login");
      return;
    }

    // Mount-time data fetch: every setState in fetchBookings happens after
    // `await`, so nothing runs synchronously in this effect (the lint rule
    // cannot model async boundaries). The function is shared with
    // cancelBooking, so it must stay at component scope.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchBookings();
  }, [authLoading, user, router, fetchBookings]);

  const cancelBooking = async (bookingId: string) => {
    try {
      setCancelling(true);

      const response = await fetch(
        `${API_URL}/bookings/${bookingId}/cancel`,
        {
          method: "PATCH",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not cancel this booking.");
      }

      toast.success("Booking cancelled successfully.");
      setCancelId(null);
      setLoading(true);
      fetchBookings();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setCancelling(false);
    }
  };

  const statusStyle = (status: Booking["status"]) => {
    switch (status) {
      case "Confirmed":
        return "bg-green-100 text-green-700";
      case "Completed":
        return "bg-blue-100 text-blue-700";
      case "Cancelled":
        return "bg-red-100 text-red-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  if (authLoading || loading) {
    return (
      <>
        <Navbar />

        <main className="mx-auto min-h-screen max-w-7xl animate-pulse px-5 py-12">
          <div className="mb-8 h-10 w-64 rounded bg-gray-200" />

          <div className="space-y-5">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-48 rounded-2xl bg-gray-200"
              />
            ))}
          </div>
        </main>
      </>
    );
  }

  if (!user) return null;

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-7xl px-5 py-12">
          <div className="mb-8">
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-indigo-600">
              Your reservations
            </p>

            <h1 className="text-3xl font-bold text-gray-900 md:text-4xl">
              My Bookings
            </h1>

            <p className="mt-2 text-gray-500">
              View and manage your studio booking requests.
            </p>
          </div>

          {bookings.length === 0 ? (
            <EmptyState
              title="No bookings yet"
              message="You haven't booked a studio yet. Explore available creative spaces and send your first booking request."
              actionLabel="Explore Studios"
              actionHref="/studios"
            />
          ) : (
            <div className="space-y-5">
              {bookings.map((booking) => (
                <article
                  key={booking._id}
                  className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
                >
                  <div className="grid grid-cols-1 md:grid-cols-[220px_1fr]">
                    <img
                      src={
                        booking.studioImage ||
                        "https://placehold.co/600x400?text=StudioSpace"
                      }
                      alt={booking.studioTitle}
                      className="h-52 w-full object-cover md:h-full"
                      onError={(e) => {
                        e.currentTarget.src =
                          "https://placehold.co/600x400?text=StudioSpace";
                      }}
                    />

                    <div className="p-5 md:p-6">
                      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h2 className="text-xl font-bold text-gray-900">
                            {booking.studioTitle}
                          </h2>

                          <p className="mt-1 text-sm text-gray-500">
                            Booking reference: {booking._id.slice(-8)}
                          </p>
                        </div>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle(
                            booking.status
                          )}`}
                        >
                          {booking.status}
                        </span>
                      </div>

                      {booking.status === "Completed" && (
                        <ReviewForm bookingId={booking._id} />
                      )}

                      <div className="mb-5 grid grid-cols-1 gap-3 text-sm text-gray-600 sm:grid-cols-2">
                        <p className="flex items-center gap-2">
                          <CalendarDays className="h-4 w-4 text-indigo-600" />
                          {booking.bookingDate}
                        </p>

                        <p className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-indigo-600" />
                          {booking.startTime} – {booking.endTime}
                        </p>

                        <p className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-indigo-600" />
                          {booking.totalHours} hour(s)
                        </p>

                        <p className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-indigo-600" />
                          Studio reservation
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-4">
                        <div>
                          <p className="text-xs text-gray-500">
                            Rental total
                          </p>

                          <p className="text-xl font-bold text-indigo-700">
                            ৳
                            {Number(booking.totalPrice).toLocaleString(
                              "en-BD"
                            )}
                          </p>

                          <p className="text-xs text-gray-500">
                            Security deposit: ৳
                            {Number(
                              booking.securityDeposit || 0
                            ).toLocaleString("en-BD")}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {(booking.status === "Confirmed" ||
                            booking.status === "Completed") && (
                            <InvoiceButton
                              booking={booking}
                              renterName={user.name}
                              renterEmail={user.email}
                            />
                          )}

                          <Link
                            href={`/studios/${booking.studioId}`}
                            className="rounded-lg border border-indigo-600 px-4 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-50"
                          >
                            View Studio
                          </Link>

                              {booking.status === "Pending" && (
                                <button
                                  type="button"
                                  onClick={() => setCancelId(booking._id)}
                                  className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                                >
                                  <XCircle className="h-4 w-4" />
                                  Cancel Request
                                </button>
                              )}
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>

      {cancelId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-title"
            className="w-full max-w-md rounded-2xl bg-white p-7 shadow-xl"
          >
            <h2 id="cancel-title" className="text-xl font-bold">
              Cancel this booking?
            </h2>

            <p className="mt-3 text-gray-600">
              The host will be notified that you no longer need this slot.
              This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setCancelId(null)}
                disabled={cancelling}
                className="rounded-lg border px-5 py-2"
              >
                Keep booking
              </button>

              <button
                type="button"
                onClick={() => cancelBooking(cancelId)}
                disabled={cancelling}
                className="rounded-lg bg-red-600 px-5 py-2 font-semibold text-white disabled:opacity-60"
              >
                {cancelling ? "Cancelling..." : "Cancel booking"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

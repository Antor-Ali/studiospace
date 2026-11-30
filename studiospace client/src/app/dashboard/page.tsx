"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  Clock,
  CheckCircle,
  LayoutDashboard,
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/app/components/Navbar";
import EmptyState from "@/app/components/EmptyState";
import { useAuth } from "@/context/AuthContext";

interface HostBooking {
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

export default function HostDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [bookings, setBookings] = useState<HostBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchHostBookings = useCallback(async () => {
    try {
      // No synchronous setState here: `loading` already starts as true, and
      // this callback is invoked from an effect (callers that want the
      // loading skeleton set it themselves before calling).
      const response = await fetch(`${API_URL}/bookings/host`, {
        credentials: "include",
      });

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to load booking requests.");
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

    // Mount-time data fetch: every setState in fetchHostBookings happens
    // after `await`, so nothing runs synchronously in this effect (the lint
    // rule cannot model async boundaries). The function is shared with
    // updateStatus, so it must stay at component scope.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchHostBookings();
  }, [authLoading, user, router, fetchHostBookings]);

  const updateStatus = async (
    bookingId: string,
    status: "Confirmed" | "Cancelled" | "Completed"
  ) => {
    try {
      setUpdatingId(bookingId);

      const response = await fetch(
        `${API_URL}/bookings/${bookingId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update booking.");
      }

      toast.success(data.message || "Booking updated.");
      setLoading(true);
      await fetchHostBookings();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const pendingCount = bookings.filter(
    (booking) => booking.status === "Pending"
  ).length;

  const confirmedCount = bookings.filter(
    (booking) => booking.status === "Confirmed"
  ).length;

  const completedCount = bookings.filter(
    (booking) => booking.status === "Completed"
  ).length;

  const statusStyle = (status: HostBooking["status"]) => {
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

          <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-28 rounded-xl bg-gray-200"
              />
            ))}
          </div>

          <div className="h-64 rounded-xl bg-gray-200" />
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-7xl px-5 py-12">
          {/* Dashboard Header */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-indigo-600">
                Host control center
              </p>

              <h1 className="text-3xl font-bold text-gray-900 md:text-4xl">
                Welcome, {user?.name || "Host"}
              </h1>

              <p className="mt-2 text-gray-500">
                Manage booking requests for your studios.
              </p>
            </div>

            <Link
              href="/add-studio"
              className="rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700"
            >
              + Add New Studio
            </Link>
          </div>

          {/* Dashboard Statistics */}
          <div className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  Pending requests
                </p>
                <CalendarDays className="h-6 w-6 text-yellow-600" />
              </div>

              <p className="text-3xl font-bold text-gray-900">
                {pendingCount}
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  Confirmed bookings
                </p>
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>

              <p className="text-3xl font-bold text-gray-900">
                {confirmedCount}
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  Completed bookings
                </p>
                <LayoutDashboard className="h-6 w-6 text-blue-600" />
              </div>

              <p className="text-3xl font-bold text-gray-900">
                {completedCount}
              </p>
            </div>
          </div>

          {/* Booking Requests */}
          <section>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-bold text-gray-900">
                Studio Booking Requests
              </h2>

              <Link
                href="/my-listings"
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
              >
                Manage My Studios
              </Link>
            </div>

            {bookings.length === 0 ? (
              <EmptyState
                title="No booking requests yet"
                message="When customers request your studios, their bookings will appear here."
                actionLabel="Add a Studio"
                actionHref="/add-studio"
              />
            ) : (
              <div className="space-y-5">
                {bookings.map((booking) => (
                  <article
                    key={booking._id}
                    className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-[190px_1fr]">
                      <img
                        src={
                          booking.studioImage ||
                          "https://placehold.co/600x400?text=StudioSpace"
                        }
                        alt={booking.studioTitle}
                        className="h-48 w-full object-cover md:h-full"
                        onError={(event) => {
                          event.currentTarget.src =
                            "https://placehold.co/600x400?text=StudioSpace";
                        }}
                      />

                      <div className="p-5 md:p-6">
                        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h3 className="text-xl font-bold text-gray-900">
                              {booking.studioTitle}
                            </h3>

                            <p className="mt-1 text-xs text-gray-500">
                              Request #{booking._id.slice(-8)}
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

                        <div className="mb-5 grid grid-cols-1 gap-3 text-sm text-gray-600 sm:grid-cols-2">
                          <p className="flex items-center gap-2">
                            <CalendarDays className="h-4 w-4 text-indigo-600" />
                            {booking.bookingDate}
                          </p>

                          <p className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-indigo-600" />
                            {booking.startTime} – {booking.endTime}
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
                              Deposit: ৳
                              {Number(
                                booking.securityDeposit || 0
                              ).toLocaleString("en-BD")}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {booking.status === "Pending" && (
                              <>
                                <button
                                  disabled={updatingId === booking._id}
                                  onClick={() =>
                                    updateStatus(
                                      booking._id,
                                      "Confirmed"
                                    )
                                  }
                                  className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                                >
                                  {updatingId === booking._id
                                    ? "Updating..."
                                    : "Confirm"}
                                </button>

                                <button
                                  disabled={updatingId === booking._id}
                                  onClick={() =>
                                    updateStatus(
                                      booking._id,
                                      "Cancelled"
                                    )
                                  }
                                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                                >
                                  Cancel
                                </button>
                              </>
                            )}

                            {booking.status === "Confirmed" && (
                              <>
                                <button
                                  disabled={updatingId === booking._id}
                                  onClick={() =>
                                    updateStatus(
                                      booking._id,
                                      "Completed"
                                    )
                                  }
                                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                                >
                                  Mark Completed
                                </button>

                                <button
                                  disabled={updatingId === booking._id}
                                  onClick={() =>
                                    updateStatus(
                                      booking._id,
                                      "Cancelled"
                                    )
                                  }
                                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                                >
                                  Cancel
                                </button>
                              </>
                            )}

                            {(booking.status === "Completed" ||
                              booking.status === "Cancelled") && (
                              <span className="text-sm text-gray-500">
                                No further actions available.
                              </span>
                            )}

                            <Link
                              href={`/studios/${booking.studioId}`}
                              className="rounded-lg border border-indigo-600 px-4 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-50"
                            >
                              View Studio
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
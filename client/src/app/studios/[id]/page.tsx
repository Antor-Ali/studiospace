
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  Users,
  Clock,
  ShieldCheck,
  CalendarDays,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/app/components/Navbar";
import StudioReviews from "@/app/components/StudioReviews";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

interface Studio {
  _id: string;
  title: string;
  category: string;
  hourlyRate: number;
  securityDeposit: number;
  maxCapacity: number;
  location: string;
  imageUrl: string;
  images?: string[];
  amenities: string[];
  overview: string;
  ownerName: string;
  ownerEmail: string;
  rating?: number;
}

export default function StudioDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const studioId = params.id as string;

  const [studio, setStudio] = useState<Studio | null>(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);

  const [bookingDate, setBookingDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  useEffect(() => {
    if (!studioId) return;

    const fetchStudio = async () => {
      try {
        setLoading(true);

        const response = await fetch(
          `${API_URL}/studios/${studioId}`,
          { credentials: "include" }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load studio.");
        }

        const studioData = data.studio;

        if (!studioData) {
          throw new Error("Studio information was not found.");
        }

        setStudio(studioData);
        setSelectedImage(studioData.imageUrl || "");
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to load studio."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStudio();
  }, [studioId]);

  const galleryImages = studio
    ? Array.from(
        new Set([
          studio.imageUrl,
          ...(studio.images || []),
        ].filter(Boolean))
      )
    : [];

  const handleBookingSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!studio) return;

    if (!bookingDate || !startTime || !endTime) {
      toast.error("Please complete all booking fields.");
      return;
    }

    if (bookingDate < new Date().toLocaleDateString("en-CA")) {
      toast.error("Please select today or a future date.");
      return;
    }

    if (endTime <= startTime) {
      toast.error("End time must be later than start time.");
      return;
    }

    try {
      setBookingLoading(true);

      const response = await fetch(`${API_URL}/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          studioId: studio._id,
          bookingDate,
          startTime,
          endTime,
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        toast.error("Please log in before booking.");
        router.push("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Booking request failed.");
      }

      toast.success("Your booking request has been submitted!");

      setBookingOpen(false);
      setBookingDate("");
      setStartTime("");
      setEndTime("");

      router.push("/my-bookings");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f8f8f6] px-5 py-20">
        <div className="mx-auto max-w-7xl animate-pulse">
          <div className="h-8 w-64 rounded bg-gray-200" />
          <div className="mt-8 h-96 rounded-2xl bg-gray-200" />
        </div>
      </main>
    );
  }

  if (!studio) {
    return (
      <main className="min-h-screen px-5 py-20 text-center">
        <h1 className="text-2xl font-bold">Studio not found</h1>
        <Link
          href="/studios"
          className="mt-5 inline-block text-[#ff6b35]"
        >
          Back to studios
        </Link>
      </main>
    );
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#f8f8f6] px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <Link
            href="/studios"
            className="inline-flex items-center gap-2 font-medium text-gray-600 hover:text-[#ff6b35]"
          >
            <ArrowLeft size={18} />
            Back to studios
          </Link>

          <div className="mt-6">
            <p className="font-semibold text-[#ff6b35]">
              {studio.category}
            </p>

            <h1 className="mt-2 text-3xl font-bold text-gray-900 sm:text-4xl">
              {studio.title}
            </h1>

            <p className="mt-3 flex items-center gap-2 text-gray-500">
              <MapPin size={18} />
              {studio.location}
            </p>
          </div>

          {/* Image gallery */}
          <section className="mt-8">
            <div className="overflow-hidden rounded-2xl bg-gray-200">
              <img
                src={selectedImage || studio.imageUrl}
                alt={studio.title}
                className="h-[300px] w-full object-cover sm:h-[480px]"
              />
            </div>

            {galleryImages.length > 0 && (
              <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
                {galleryImages.map((image, index) => (
                  <button
                    type="button"
                    key={`${image}-${index}`}
                    onClick={() => setSelectedImage(image)}
                    aria-label={`View studio image ${index + 1}`}
                    aria-pressed={selectedImage === image}
                    className={`overflow-hidden rounded-xl border-2 ${
                      selectedImage === image
                        ? "border-[#ff6b35]"
                        : "border-transparent"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${studio.title} image ${index + 1}`}
                      className="h-24 w-full object-cover sm:h-28"
                    />
                  </button>
                ))}
              </div>
            )}
          </section>

          <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px]">
            {/* Studio information */}
            <div>
              <section>
                <h2 className="text-2xl font-bold text-gray-900">
                  About this studio
                </h2>

                <p className="mt-4 whitespace-pre-line leading-8 text-gray-600">
                  {studio.overview}
                </p>
              </section>

              <section className="mt-10">
                <h2 className="text-2xl font-bold text-gray-900">
                  Studio information
                </h2>

                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <div className="flex items-center gap-3 rounded-xl bg-white p-5">
                    <Users className="text-[#ff6b35]" />
                    <div>
                      <p className="text-sm text-gray-500">
                        Maximum capacity
                      </p>
                      <p className="font-semibold">
                        {studio.maxCapacity} people
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-xl bg-white p-5">
                    <Clock className="text-[#ff6b35]" />
                    <div>
                      <p className="text-sm text-gray-500">
                        Rental rate
                      </p>
                      <p className="font-semibold">
                        ৳{studio.hourlyRate} / hour
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-xl bg-white p-5">
                    <ShieldCheck className="text-[#ff6b35]" />
                    <div>
                      <p className="text-sm text-gray-500">
                        Security deposit
                      </p>
                      <p className="font-semibold">
                        ৳{studio.securityDeposit}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-xl bg-white p-5">
                    <Star className="text-[#ff6b35]" />
                    <div>
                      <p className="text-sm text-gray-500">
                        Rating
                      </p>
                      <p className="font-semibold">
                        {Number(studio.rating || 0).toFixed(1)} / 5
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              <section className="mt-10">
                <h2 className="text-2xl font-bold text-gray-900">
                  Amenities
                </h2>

                {studio.amenities?.length ? (
                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {studio.amenities.map((amenity) => (
                      <div
                        key={amenity}
                        className="rounded-lg bg-white p-4 text-gray-700"
                      >
                        ✓ {amenity}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 text-gray-500">
                    No amenities listed.
                  </p>
                )}
              </section>

              <section className="mt-10">
                <h2 className="text-2xl font-bold text-gray-900">
                  Hosted by
                </h2>

                <div className="mt-4 rounded-xl bg-white p-5">
                  <p className="font-semibold text-gray-900">
                    {studio.ownerName || "Studio owner"}
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    {studio.ownerEmail}
                  </p>
                </div>
              </section>

              <section className="mt-10">
                <StudioReviews studioId={studio._id} />
              </section>
            </div>

            {/* Booking card */}
            <aside className="h-fit rounded-2xl bg-white p-6 shadow-sm lg:sticky lg:top-8">
              <p className="text-2xl font-bold text-gray-900">
                ৳{studio.hourlyRate}
                <span className="text-base font-normal text-gray-500">
                  {" "}/ hour
                </span>
              </p>

              <div className="mt-5 border-t border-gray-100 pt-5">
                <p className="text-sm text-gray-500">
                  Security deposit
                </p>
                <p className="mt-1 font-semibold">
                  ৳{studio.securityDeposit}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setBookingOpen(true)}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-[#ff6b35] px-5 py-4 font-semibold text-white hover:bg-[#e85b29]"
              >
                <CalendarDays size={19} />
                Request Booking
              </button>

              <p className="mt-4 text-center text-xs text-gray-500">
                Booking availability will be confirmed by the host.
              </p>
            </aside>
          </div>
        </div>
      </main>

      {/* Booking modal */}
      {bookingOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 px-4 py-8">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">
                Request a booking
              </h2>

              <button
                type="button"
                onClick={() => setBookingOpen(false)}
                disabled={bookingLoading}
                className="text-2xl text-gray-500"
                aria-label="Close booking form"
              >
                ×
              </button>
            </div>

            <p className="mt-2 text-sm text-gray-500">
              {studio.title}
            </p>

            <form
              onSubmit={handleBookingSubmit}
              className="mt-6 space-y-5"
            >
              <div>
                <label className="mb-2 block font-medium">
                  Booking date
                </label>
                <input
                  type="date"
                  required
                  min={new Date().toLocaleDateString("en-CA")}
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3"
                />
              </div>

              <div>
                <label className="mb-2 block font-medium">
                  Start time
                </label>
                <input
                  type="time"
                  required
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3"
                />
              </div>

              <div>
                <label className="mb-2 block font-medium">
                  End time
                </label>
                <input
                  type="time"
                  required
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3"
                />
              </div>

              <div className="rounded-lg bg-gray-50 p-4">
                <p className="text-sm text-gray-500">
                  Hourly rental rate
                </p>
                <p className="mt-1 font-bold">
                  ৳{studio.hourlyRate} / hour
                </p>
              </div>

              <button
                type="submit"
                disabled={bookingLoading}
                className="w-full rounded-lg bg-[#ff6b35] px-5 py-3 font-semibold text-white disabled:opacity-60"
              >
                {bookingLoading
                  ? "Submitting..."
                  : "Submit Booking Request"}
              </button>

              <button
                type="button"
                onClick={() => setBookingOpen(false)}
                disabled={bookingLoading}
                className="w-full rounded-lg border border-gray-300 px-5 py-3 font-medium text-gray-700"
              >
                Cancel
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

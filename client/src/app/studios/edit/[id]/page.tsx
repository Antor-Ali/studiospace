
"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

const categories = [
  "Photo Studio",
  "Film Stage",
  "Podcast Lounge",
  "Music Suite",
  "Workshop",
];

const availableAmenities = [
  "Wi-Fi",
  "Air Conditioning",
  "Lighting Equipment",
  "Soundproofing",
  "Parking",
  "Restroom",
  "Kitchen",
  "Projector",
];

const isValidImageUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

interface Studio {
  _id: string;
  ownerId: string;
  title: string;
  category: string;
  hourlyRate: number;
  securityDeposit: number;
  maxCapacity: number;
  location: string;
  imageUrl: string;
  images?: string[];
  amenities?: string[];
  overview: string;
}

export default function EditStudioPage() {
  const params = useParams();
  const studioId = params.id as string;
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);
  const [ownerId, setOwnerId] = useState("");
  const [saving, setSaving] = useState(false);
  const [amenities, setAmenities] = useState<string[]>([]);
  const [imagesText, setImagesText] = useState("");

  const [form, setForm] = useState({
    title: "",
    category: "Photo Studio",
    hourlyRate: "",
    securityDeposit: "",
    maxCapacity: "",
    location: "",
    imageUrl: "",
    overview: "",
  });

  useEffect(() => {
    if (!studioId) return;

    // Fetch defined inside the effect (React's documented pattern): every
    // setState happens after `await`, never synchronously in the effect.
    const loadStudio = async () => {
      try {
        const response = await fetch(`${API_URL}/studios/${studioId}`);

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load this studio listing."
          );
        }

        const studio: Studio = data.studio;

        setOwnerId(String(studio.ownerId));
        setForm({
          title: studio.title,
          category: studio.category,
          hourlyRate: String(studio.hourlyRate),
          securityDeposit: String(studio.securityDeposit),
          maxCapacity: String(studio.maxCapacity),
          location: studio.location,
          imageUrl: studio.imageUrl,
          overview: studio.overview,
        });
        setAmenities(studio.amenities ?? []);
        setImagesText((studio.images ?? []).join("\n"));
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to load this studio listing."
        );
        setMissing(true);
      } finally {
        setLoading(false);
      }
    };

    loadStudio();
  }, [studioId]);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.push("/login");
    }
  }, [authLoading, user, router]);

  const updateField = (field: keyof typeof form, value: string) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const toggleAmenity = (amenity: string) => {
    setAmenities((previous) =>
      previous.includes(amenity)
        ? previous.filter((item) => item !== amenity)
        : [...previous, amenity]
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!user) {
      toast.error("Please log in before editing a studio.");
      router.push("/login");
      return;
    }

    if (!isValidImageUrl(form.imageUrl.trim())) {
      toast.error("Please enter a valid main image URL.");
      return;
    }

    const images = Array.from(
      new Set(
        imagesText
          .split(/\r?\n/)
          .map((url) => url.trim())
          .filter(Boolean)
      )
    );

    if (images.length > 10) {
      toast.error("You can add a maximum of 10 gallery images.");
      return;
    }

    if (images.some((url) => !isValidImageUrl(url))) {
      toast.error(
        "One or more gallery image URLs are invalid. Use HTTP or HTTPS URLs."
      );
      return;
    }

    const hourlyRate = Number(form.hourlyRate);
    const securityDeposit = Number(form.securityDeposit);
    const maxCapacity = Number(form.maxCapacity);

    if (
      !Number.isFinite(hourlyRate) ||
      hourlyRate <= 0 ||
      !Number.isFinite(securityDeposit) ||
      securityDeposit < 0 ||
      !Number.isInteger(maxCapacity) ||
      maxCapacity < 1
    ) {
      toast.error("Please enter valid prices and capacity.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(`${API_URL}/studios/${studioId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          ...form,
          imageUrl: form.imageUrl.trim(),
          hourlyRate,
          securityDeposit,
          maxCapacity,
          amenities,
          images,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update studio.");
      }

      toast.success("Your studio listing has been updated!");
      router.push("/my-listings");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading || authLoading) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-20">
        <div className="h-8 w-56 animate-pulse rounded bg-gray-200" />
        <div className="mt-6 h-72 animate-pulse rounded-2xl bg-gray-200" />
      </main>
    );
  }

  if (!user) return null;

  if (missing) {
    return (
      <main className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="text-3xl font-bold">Listing not found</h1>
        <p className="mt-3 text-gray-600">
          This studio listing does not exist or could not be loaded.
        </p>
        <Link
          href="/my-listings"
          className="mt-6 inline-block rounded-lg bg-[#ff6b35] px-6 py-3 font-semibold text-white"
        >
          Back to My Listings
        </Link>
      </main>
    );
  }

  if (ownerId && ownerId !== user.id) {
    return (
      <main className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="text-3xl font-bold">Not your listing</h1>
        <p className="mt-3 text-gray-600">
          You can only edit studios that you own.
        </p>
        <Link
          href="/my-listings"
          className="mt-6 inline-block rounded-lg bg-[#ff6b35] px-6 py-3 font-semibold text-white"
        >
          Back to My Listings
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f8f6] px-4 py-12">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/my-listings"
          className="text-sm font-semibold text-[#ff6b35]"
        >
          ← Back to my listings
        </Link>

        <div className="mt-5 rounded-2xl bg-white p-6 shadow-sm sm:p-10">
          <h1 className="text-3xl font-bold text-gray-900">
            Edit your studio
          </h1>

          <p className="mt-2 text-gray-500">
            Update the details of{" "}
            <span className="font-semibold text-gray-700">
              {form.title}
            </span>{" "}
            before saving.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div>
              <label className="mb-2 block font-medium">
                Studio title *
              </label>
              <input
                required
                minLength={3}
                maxLength={100}
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="Example: Modern Photography Studio"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#ff6b35]"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">
                Studio category *
              </label>
              <select
                required
                value={form.category}
                onChange={(e) => updateField("category", e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <label className="mb-2 block font-medium">
                  Hourly rate *
                </label>
                <input
                  required
                  type="number"
                  min="1"
                  step="0.01"
                  value={form.hourlyRate}
                  onChange={(e) =>
                    updateField("hourlyRate", e.target.value)
                  }
                  placeholder="50"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3"
                />
              </div>

              <div>
                <label className="mb-2 block font-medium">
                  Security deposit *
                </label>
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.securityDeposit}
                  onChange={(e) =>
                    updateField("securityDeposit", e.target.value)
                  }
                  placeholder="100"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3"
                />
              </div>

              <div>
                <label className="mb-2 block font-medium">
                  Max capacity *
                </label>
                <input
                  required
                  type="number"
                  min="1"
                  step="1"
                  value={form.maxCapacity}
                  onChange={(e) =>
                    updateField("maxCapacity", e.target.value)
                  }
                  placeholder="8"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block font-medium">
                Location / address *
              </label>
              <input
                required
                value={form.location}
                onChange={(e) => updateField("location", e.target.value)}
                placeholder="Example: Dhanmondi, Dhaka, Bangladesh"
                className="w-full rounded-lg border border-gray-300 px-4 py-3"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">
                Main studio image URL *
              </label>
              <input
                required
                type="url"
                value={form.imageUrl}
                onChange={(e) => updateField("imageUrl", e.target.value)}
                placeholder="https://example.com/studio-image.jpg"
                className="w-full rounded-lg border border-gray-300 px-4 py-3"
              />
              <p className="mt-2 text-xs text-gray-500">
                This will be the main image displayed for your studio.
              </p>
            </div>

            <div>
              <label className="mb-2 block font-medium">
                Additional gallery images
              </label>

              <textarea
                rows={5}
                value={imagesText}
                onChange={(e) => setImagesText(e.target.value)}
                placeholder={`https://example.com/studio-image-2.jpg\nhttps://example.com/studio-image-3.jpg\nhttps://example.com/studio-image-4.jpg`}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#ff6b35]"
              />

              <p className="mt-2 text-xs text-gray-500">
                Add up to 10 additional image URLs. Put each URL on a
                separate line. Use publicly accessible HTTP or HTTPS image
                links.
              </p>

              <p className="mt-1 text-xs font-medium text-gray-600">
                Additional images entered:{" "}
                {
                  imagesText
                    .split(/\r?\n/)
                    .map((url) => url.trim())
                    .filter(Boolean).length
                }
                / 10
              </p>
            </div>

            <div>
              <label className="mb-3 block font-medium">
                Amenities
              </label>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {availableAmenities.map((amenity) => (
                  <label
                    key={amenity}
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 p-3 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={amenities.includes(amenity)}
                      onChange={() => toggleAmenity(amenity)}
                      className="accent-[#ff6b35]"
                    />
                    {amenity}
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block font-medium">
                Studio overview *
              </label>
              <textarea
                required
                minLength={20}
                maxLength={2000}
                rows={5}
                value={form.overview}
                onChange={(e) => updateField("overview", e.target.value)}
                placeholder="Describe your space, equipment, atmosphere, and what makes it special..."
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#ff6b35]"
              />
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="font-semibold text-gray-800">
                Listing owner
              </p>
              <p className="mt-1 text-sm text-gray-600">
                {user.name}
              </p>
              <p className="text-sm text-gray-600">
                {user.email}
              </p>
              <p className="mt-2 text-xs text-gray-500">
                Owner information cannot be changed from this form.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/my-listings"
                className="flex-1 rounded-lg border border-gray-300 px-6 py-4 text-center font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={saving}
                className="flex-1 rounded-lg bg-[#ff6b35] px-6 py-4 font-semibold text-white transition hover:bg-[#e85b29] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}

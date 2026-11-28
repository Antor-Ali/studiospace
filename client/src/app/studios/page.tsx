
"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, MapPin, SlidersHorizontal, Star } from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/app/components/Navbar";
import EmptyState from "@/app/components/EmptyState";
import WishlistButton from "@/components/WishlistButton";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

interface Studio {
  _id: string;
  title: string;
  category: string;
  hourlyRate: number;
  location: string;
  imageUrl: string;
  images?: string[];
  rating?: number;
  overview?: string;
  amenities?: string[];
}

type SortOption = "newest" | "price-low" | "price-high" | "rating";

function ExploreStudiosContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") || "";

  const [studios, setStudios] = useState<Studio[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(
    categoryParam || "All"
  );
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [error, setError] = useState("");

  const fetchStudios = useCallback(async () => {
    try {
      // No synchronous setState here: `loading` starts as true and `error`
      // starts empty, and this callback is only invoked from an effect.
      const response = await fetch(`${API_URL}/studios`);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load studios.");
      }

      setStudios(data.studios || []);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to load studios.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Mount-time data fetch: every setState in fetchStudios happens after
    // `await`, so nothing runs synchronously in this effect (the lint rule
    // cannot model async boundaries). The function is shared with the
    // "Try Again" button, so it must stay at component scope.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchStudios();
  }, [fetchStudios]);

  const categories = useMemo(() => {
    const availableCategories = studios
      .map((studio) => studio.category)
      .filter(Boolean);

    return ["All", ...Array.from(new Set(availableCategories)).sort()];
  }, [studios]);

  const filteredStudios = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    const filtered = studios.filter((studio) => {
      const matchesSearch =
        !searchText ||
        studio.title?.toLowerCase().includes(searchText) ||
        studio.category?.toLowerCase().includes(searchText) ||
        studio.location?.toLowerCase().includes(searchText) ||
        studio.overview?.toLowerCase().includes(searchText);

      const matchesCategory =
        selectedCategory === "All" ||
        studio.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "price-low":
          return Number(a.hourlyRate || 0) - Number(b.hourlyRate || 0);

        case "price-high":
          return Number(b.hourlyRate || 0) - Number(a.hourlyRate || 0);

        case "rating":
          return Number(b.rating || 0) - Number(a.rating || 0);

        default:
          return 0;
      }
    });
  }, [studios, search, selectedCategory, sortBy]);

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#f8f8f6]">
        <section className="bg-gray-900 px-5 py-16 text-center text-white md:py-20">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-orange-400">
            Find Your Creative Space
          </p>

          <h1 className="text-3xl font-extrabold md:text-5xl">
            Explore Studios
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-gray-300">
            Discover and book inspiring creative spaces for your next project.
          </p>

          <div className="mx-auto mt-8 flex max-w-2xl items-center gap-3 rounded-xl bg-white px-4 py-3 shadow-lg">
            <Search className="shrink-0 text-gray-400" size={22} />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by studio name, category, or location..."
              className="w-full bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
            />
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-12">
          <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Discover Creative Spaces
              </h2>

              <p className="mt-2 text-gray-500">
                {loading
                  ? "Loading studios..."
                  : `${filteredStudios.length} studio(s) found`}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <SlidersHorizontal size={20} className="text-gray-500" />

              <label
                htmlFor="studio-sort"
                className="text-sm font-medium text-gray-700"
              >
                Sort by:
              </label>

              <select
                id="studio-sort"
                value={sortBy}
                onChange={(event) =>
                  setSortBy(event.target.value as SortOption)
                }
                className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-orange-500"
              >
                <option value="newest">Newest</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>

          {!loading && !error && studios.length > 0 && (
            <div className="mb-8 flex flex-wrap gap-3">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                    selectedCategory === category
                      ? "bg-orange-500 text-white"
                      : "border border-gray-300 bg-white text-gray-700 hover:border-orange-500 hover:text-orange-600"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div
                  key={item}
                  className="overflow-hidden rounded-2xl bg-white shadow-sm"
                >
                  <div className="h-56 animate-pulse bg-gray-200" />

                  <div className="space-y-3 p-5">
                    <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
                    <div className="h-6 w-3/4 animate-pulse rounded bg-gray-200" />
                    <div className="h-4 w-1/2 animate-pulse rounded bg-gray-200" />
                    <div className="h-10 animate-pulse rounded bg-gray-200" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl bg-white px-6 py-14 text-center">
              <h2 className="text-xl font-bold text-gray-900">
                Unable to load studios
              </h2>

              <p className="mt-2 text-gray-500">{error}</p>

              <button
                type="button"
                onClick={fetchStudios}
                className="mt-6 rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600"
              >
                Try Again
              </button>
            </div>
          ) : filteredStudios.length === 0 ? (
            <EmptyState
              title={
                studios.length === 0
                  ? "No studios available yet"
                  : "No matching studios found"
              }
              message={
                studios.length === 0
                  ? "There are no published studios right now. Please check again later."
                  : "Try another search term or select a different category to find your creative space."
              }
            />
          ) : (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {filteredStudios.map((studio) => (
                <article
                  key={studio._id}
                  className="group overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <Link
                    href={`/studios/${studio._id}`}
                    className="block"
                  >
                    <div className="relative h-56 overflow-hidden bg-gray-200">
                      <img
                        src={
                          studio.imageUrl ||
                          "https://placehold.co/600x400?text=StudioSpace"
                        }
                        alt={studio.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        onError={(event) => {
                          event.currentTarget.src =
                            "https://placehold.co/600x400?text=StudioSpace";
                        }}
                      />

                      <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-bold text-orange-600 shadow">
                        {studio.category}
                      </span>

                      <div className="absolute right-4 top-4">
                        <WishlistButton studioId={studio._id} />
                      </div>
                    </div>

                    <div className="p-5">
                      <h3 className="text-xl font-bold text-gray-900 transition group-hover:text-orange-600">
                        {studio.title}
                      </h3>

                      <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                        <MapPin size={16} />
                        {studio.location}
                      </p>

                      <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                        <p className="font-bold text-gray-900">
                          ৳
                          {Number(studio.hourlyRate || 0).toLocaleString(
                            "en-BD"
                          )}
                          <span className="font-normal text-gray-500">
                            {" "}/ hour
                          </span>
                        </p>

                        <span className="flex items-center gap-1 text-sm text-gray-600">
                          <Star
                            size={16}
                            className="fill-yellow-400 text-yellow-400"
                          />
                          {Number(studio.rating || 0).toFixed(1)}
                        </span>
                      </div>

                      <span className="mt-5 block w-full rounded-lg bg-orange-500 py-3 text-center font-semibold text-white transition group-hover:bg-orange-600">
                        View Studio
                      </span>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}

export default function ExploreStudiosPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#f8f8f6]">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500" />
        </main>
      }
    >
      <ExploreStudiosContent />
    </Suspense>
  );
}


"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Pencil, Trash2, Plus, MapPin } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import EmptyState from "@/app/components/EmptyState";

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
  rating: number;
}

export default function MyListingsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [studios, setStudios] = useState<Studio[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && user) {
      // Fetch defined inside the effect (React's documented pattern): all
      // setState calls happen after `await`, never synchronously in the
      // effect body itself.
      const fetchMyStudios = async () => {
        try {
          const response = await fetch(`${API_URL}/studios/mine`, {
            credentials: "include",
          });

          if (response.status === 401) {
            router.push("/login");
            return;
          }

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.message || "Unable to load listings.");
          }

          setStudios(data.studios || []);
        } catch (error) {
          toast.error(
            error instanceof Error ? error.message : "Unable to load listings."
          );
        } finally {
          setLoading(false);
        }
      };

      fetchMyStudios();
    } else if (!authLoading && !user) {
      router.push("/login");
    }
  }, [authLoading, user, router]);

  const deleteStudio = async (id: string) => {
    try {
      setDeletingId(id);

      const response = await fetch(`${API_URL}/studios/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete listing.");
      }

      setStudios((previous) =>
        previous.filter((studio) => studio._id !== id)
      );

      setConfirmId(null);
      toast.success("Studio listing deleted.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Delete failed."
      );
    } finally {
      setDeletingId(null);
    }
  };

  if (authLoading || loading) {
    return (
      <main className="mx-auto max-w-7xl px-5 py-20">
        <div className="h-8 w-64 animate-pulse rounded bg-gray-200" />

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-72 animate-pulse rounded-xl bg-gray-200"
            />
          ))}
        </div>
      </main>
    );
  }

  if (!user) return null;

  return (
    <main className="min-h-screen bg-[#f8f8f6] px-5 py-12">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-semibold text-[#ff6b35]">
              HOST DASHBOARD
            </p>

            <h1 className="mt-2 text-3xl font-bold text-gray-900">
              My Studio Listings
            </h1>

            <p className="mt-2 text-gray-500">
              Manage the creative spaces you have published.
            </p>
          </div>

          <Link
            href="/add-studio"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#ff6b35] px-5 py-3 font-semibold text-white"
          >
            <Plus size={20} />
            Add New Studio
          </Link>
        </div>

        <div className="mt-8">
          <p className="font-medium text-gray-700">
            Total listings: {studios.length}
          </p>
        </div>

        {studios.length === 0 ? (
          <div className="mt-10">
            <EmptyState
              title="No studios yet"
              message="You haven't published any creative spaces. Add your first studio and start welcoming customers."
              actionLabel="Create Your First Listing"
              actionHref="/add-studio"
            />
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {studios.map((studio) => (
              <article
                key={studio._id}
                className="overflow-hidden rounded-2xl bg-white shadow-sm"
              >
                <img
                  src={studio.imageUrl}
                  alt={studio.title}
                  className="h-52 w-full object-cover"
                />

                <div className="p-5">
                  <span className="text-sm font-semibold text-[#ff6b35]">
                    {studio.category}
                  </span>

                  <h2 className="mt-2 text-xl font-bold text-gray-900">
                    {studio.title}
                  </h2>

                  <p className="mt-2 flex items-center gap-1 text-sm text-gray-500">
                    <MapPin size={16} />
                    {studio.location}
                  </p>

                  <div className="mt-4 flex items-center justify-between">
                    <p className="font-bold text-gray-900">
                      ৳{studio.hourlyRate}
                      <span className="font-normal text-gray-500">
                        {" "}/ hour
                      </span>
                    </p>

                    <span className="text-sm text-gray-500">
                      ★ {Number(studio.rating || 0).toFixed(1)}
                    </span>
                  </div>

                  <div className="mt-5 flex gap-3">
                    <Link
                      href={`/studios/edit/${studio._id}`}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-300 py-2 font-medium text-gray-700 hover:bg-gray-50"
                    >
                      <Pencil size={16} />
                      Edit
                    </Link>

                    <button
                      type="button"
                      onClick={() => setConfirmId(studio._id)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-200 py-2 font-medium text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {confirmId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            className="w-full max-w-md rounded-2xl bg-white p-7 shadow-xl"
          >
            <h2 id="delete-title" className="text-xl font-bold">
              Delete this studio?
            </h2>

            <p className="mt-3 text-gray-600">
              This action cannot be undone. Are you sure you want to delete
              this listing?
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmId(null)}
                disabled={deletingId !== null}
                className="rounded-lg border px-5 py-2"
              >
                Keep listing
              </button>

              <button
                type="button"
                onClick={() => deleteStudio(confirmId)}
                disabled={deletingId !== null}
                className="rounded-lg bg-red-600 px-5 py-2 font-semibold text-white disabled:opacity-60"
              >
                {deletingId === confirmId ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

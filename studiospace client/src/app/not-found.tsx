
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-6 text-center dark:bg-gray-950">
      <div className="mb-6 text-8xl" aria-hidden="true">
        🎬
      </div>

      <p className="mb-3 text-sm font-bold uppercase tracking-[0.3em] text-purple-600">
        StudioSpace
      </p>

      <h1 className="text-8xl font-extrabold text-gray-900 dark:text-white">
        404
      </h1>

      <h2 className="mt-4 text-2xl font-bold text-gray-800 dark:text-gray-100">
        This studio doesn&apos;t exist!
      </h2>

      <p className="mt-3 max-w-md text-gray-600 dark:text-gray-400">
        Looks like you&apos;ve wandered off the set. The page you&apos;re
        looking for may have been moved or no longer exists.
      </p>

      <Link
        href="/"
        className="mt-8 rounded-xl bg-purple-600 px-8 py-3 font-semibold text-white transition hover:bg-purple-700"
      >
        Return to Home
      </Link>
    </main>
  );
}

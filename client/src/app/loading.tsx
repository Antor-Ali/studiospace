
export default function Loading() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center bg-gray-50 dark:bg-gray-950">
      <div className="relative flex h-16 w-16 items-center justify-center">
        <div className="absolute h-16 w-16 animate-spin rounded-full border-4 border-purple-200 border-t-purple-600" />
        <span className="text-2xl">🎬</span>
      </div>

      <h2 className="mt-6 text-xl font-bold text-gray-900 dark:text-white">
        StudioSpace
      </h2>

      <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
        Preparing your creative space...
      </p>
    </main>
  );
}


import Link from "next/link";

interface EmptyStateProps {
  title?: string;
  message?: string;
  actionLabel?: string;
  actionHref?: string;
}

export default function EmptyState({
  title = "Nothing here yet",
  message = "There is no information to display right now.",
  actionLabel,
  actionHref,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center dark:border-gray-700 dark:bg-gray-900">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-purple-100 text-3xl dark:bg-purple-900/30">
        ✨
      </div>

      <h2 className="text-xl font-bold text-gray-900 dark:text-white">
        {title}
      </h2>

      <p className="mt-2 max-w-md text-sm text-gray-600 dark:text-gray-400">
        {message}
      </p>

      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="mt-6 rounded-xl bg-purple-600 px-6 py-3 font-semibold text-white transition hover:bg-purple-700"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

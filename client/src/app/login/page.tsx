
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import GoogleSignInButton from "@/components/GoogleSignInButton";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setLoading(true);
      await login(email, password);
      toast.success("Welcome back!");
      router.push("/");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Login failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f8f8f6] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <Link href="/" className="text-2xl font-bold text-[#ff6b35]">
          StudioSpace
        </Link>

        <h1 className="mt-8 text-3xl font-bold text-gray-900">
          Welcome back
        </h1>
        <p className="mt-2 text-gray-500">
          Login to continue exploring creative spaces.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Email address
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#ff6b35]"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Password
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#ff6b35]"
            />
            <div className="mt-2 text-right">
              <button
                type="button"
                onClick={() =>
                  toast.info(
                    "Password reset is not available yet. Please contact support."
                  )
                }
                className="text-xs font-semibold text-[#ff6b35] hover:underline"
              >
                Forgot password?
              </button>
            </div>
          </div>
      <div className="my-5 flex items-center gap-3">
  <div className="h-px flex-1 bg-gray-300" />
  <span className="text-sm text-gray-500">OR</span>
  <div className="h-px flex-1 bg-gray-300" />
</div>

<GoogleSignInButton />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#ff6b35] py-3 font-semibold text-white hover:bg-[#e85b29] disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="mt-6 text-center text-gray-600">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-semibold text-[#ff6b35]">
            Register
          </Link>
        </p>
      </div>
    </main>
  );
}

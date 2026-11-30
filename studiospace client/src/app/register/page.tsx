
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import GoogleSignInButton from "@/components/GoogleSignInButton";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photoURL, setPhotoURL] = useState("");
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (
      password.length < 6 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password)
    ) {
      const message =
        "Use at least 6 characters, including uppercase and lowercase letters.";
      setPasswordError(message);
      toast.error(message);
      return;
    }

    setPasswordError("");

    if (photoURL.trim()) {
      try {
        const parsed = new URL(photoURL.trim());
        if (!["http:", "https:"].includes(parsed.protocol)) {
          throw new Error("unsupported protocol");
        }
      } catch {
        toast.error("Photo URL must be a valid HTTP or HTTPS link.");
        return;
      }
    }

    try {
      setLoading(true);
      await register(name, email, password, photoURL.trim());
      toast.success("Account created successfully!");
      router.push("/login");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Registration failed."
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
          Create your account
        </h1>
        <p className="mt-2 text-gray-500">
          Join StudioSpace and discover creative spaces.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Full name
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#ff6b35]"
            />
          </div>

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
              Photo URL
            </label>
            <input
              type="url"
              value={photoURL}
              onChange={(e) => setPhotoURL(e.target.value)}
              placeholder="https://example.com/your-photo.jpg"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#ff6b35]"
            />
            <p className="mt-2 text-xs text-gray-500">
              Optional. Used as your profile avatar.
            </p>
          </div>

          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Password
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (passwordError) setPasswordError("");
              }}
              placeholder="Create a password"
              aria-invalid={Boolean(passwordError)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#ff6b35]"
            />
            {passwordError ? (
              <p
                role="alert"
                className="mt-2 text-xs font-medium text-red-600"
              >
                {passwordError}
              </p>
            ) : (
              <p className="mt-2 text-xs text-gray-500">
                Minimum 6 characters, with uppercase and lowercase letters.
              </p>
            )}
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
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-gray-600">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[#ff6b35]">
            Login
          </Link>
        </p>
      </div>
    </main>
  );
}

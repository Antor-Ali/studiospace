
"use client";

import Link from "next/link";
import { useSyncExternalStore, useState, type FormEvent } from "react";
import { toast } from "sonner";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

export default function Footer() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  // The year is external data: read it on the client only (after hydration)
  // so the prerendered HTML never bakes in a stale year, and without a
  // setState call inside an effect. The server snapshot stays "" to match
  // the prerendered markup, exactly like the original behavior.
  const currentYear = useSyncExternalStore<number | "">(
    () => () => {},
    () => new Date().getFullYear(),
    () => ""
  );

  const handleSubscribe = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/newsletter/subscribe`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: cleanEmail }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Unable to subscribe right now.");
      }

      toast.success(data.message || "Thanks for subscribing!");
      setEmail("");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="bg-[#101014] text-white">
      <div className="mx-auto max-w-7xl px-6 pb-10 pt-16 sm:px-8 lg:px-10">
        {/* Main footer */}
        <div className="grid grid-cols-1 gap-12 border-b border-white/10 pb-12 sm:grid-cols-2 lg:grid-cols-5">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-600 text-xl font-bold">
                S
              </span>
              <span className="text-2xl font-bold tracking-tight">
                Studio<span className="text-purple-400">Space</span>
              </span>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-7 text-gray-400">
              Discover inspiring creative spaces, connect with talented
              creators, and bring your next big idea to life.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              {[
                { label: "Instagram", href: "https://www.instagram.com/" },
                { label: "Facebook", href: "https://www.facebook.com/" },
                { label: "YouTube", href: "https://www.youtube.com/" },
                { label: "X", href: "https://x.com/" },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="rounded-full border border-white/15 px-4 py-2 text-xs text-gray-300 transition hover:border-purple-400 hover:bg-purple-600/15 hover:text-white"
                >
                  {social.label}
                </a>
              ))}
            </div>
          </div>

          {/* Explore */}
          <div>
            <h3 className="mb-5 text-sm font-semibold uppercase tracking-wider text-white">
              Explore
            </h3>
            <ul className="space-y-4 text-sm text-gray-400">
              <li><Link className="transition hover:text-purple-400" href="/studios">All Studios</Link></li>
              <li><Link className="transition hover:text-purple-400" href="/studios?category=Photo%20Studio">Photo Studios</Link></li>
              <li><Link className="transition hover:text-purple-400" href="/studios?category=Film%20Stage">Film Stages</Link></li>
              <li><Link className="transition hover:text-purple-400" href="/studios?category=Podcast%20Lounge">Podcast Lounges</Link></li>
              <li><Link className="transition hover:text-purple-400" href="/studios?category=Music%20Suite">Music Suites</Link></li>
            </ul>
          </div>

          {/* For Hosts */}
          <div>
            <h3 className="mb-5 text-sm font-semibold uppercase tracking-wider text-white">
              For Hosts
            </h3>
            <ul className="space-y-4 text-sm text-gray-400">
              <li><Link className="transition hover:text-purple-400" href="/add-studio">List Your Studio</Link></li>
              <li><Link className="transition hover:text-purple-400" href="/my-listings">Manage Listings</Link></li>
              <li><Link className="transition hover:text-purple-400" href="/dashboard">Dashboard</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="mb-5 text-sm font-semibold uppercase tracking-wider text-white">
              Company
            </h3>
            <ul className="space-y-4 text-sm text-gray-400">
              <li><Link className="transition hover:text-purple-400" href="/about">About Us</Link></li>
              <li><Link className="transition hover:text-purple-400" href="/#how-it-works">How It Works</Link></li>
              <li><Link className="transition hover:text-purple-400" href="/login">Login</Link></li>
              <li><Link className="transition hover:text-purple-400" href="/register">Create Account</Link></li>
            </ul>
          </div>
        </div>

        {/* Newsletter */}
        <div className="flex flex-col gap-6 border-b border-white/10 py-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-lg">
            <h3 className="text-xl font-semibold">
              Stay in the creative loop.
            </h3>
            <p className="mt-2 text-sm leading-6 text-gray-400">
              Get studio inspiration, updates, and creative opportunities
              delivered to your inbox.
            </p>
          </div>

          <form
            onSubmit={handleSubscribe}
            className="flex w-full max-w-md flex-col gap-3 sm:flex-row"
          >
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your email address"
              aria-label="Email address"
              required
              disabled={loading}
              className="min-w-0 flex-1 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-purple-500 disabled:opacity-60"
            />

            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-purple-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Subscribing..." : "Subscribe"}
            </button>
          </form>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-4 pt-8 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-gray-500">
            © {currentYear} StudioSpace. All rights reserved.
          </p>

          <p className="text-xs text-gray-500">
            Made for creators, by creators.
          </p>

          <div className="flex gap-5 text-xs text-gray-500">
            <Link href="/privacy" className="transition hover:text-white">
              Privacy
            </Link>
            <Link href="/terms" className="transition hover:text-white">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

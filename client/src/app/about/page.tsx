
import Link from "next/link";
import {
  Camera,
  Film,
  Mic,
  Music,
  Users,
  ShieldCheck,
  Search,
  CalendarCheck,
} from "lucide-react";
import Navbar from "@/app/components/Navbar";
// import Footer from "@/components/Footer";

const features = [
  {
    icon: Search,
    title: "Discover creative spaces",
    description:
      "Explore different studios and find a space that matches your project, style, and budget.",
  },
  {
    icon: CalendarCheck,
    title: "Simple booking requests",
    description:
      "Choose your preferred date and time and send a booking request directly through the platform.",
  },
  {
    icon: ShieldCheck,
    title: "Clear booking information",
    description:
      "Review hourly rates, security deposits, amenities, and studio details before requesting a booking.",
  },
  {
    icon: Users,
    title: "Support for studio hosts",
    description:
      "Studio owners can publish their spaces and manage customer booking requests from one dashboard.",
  },
];

const categories = [
  { icon: Camera, name: "Photography studios" },
  { icon: Film, name: "Film and video stages" },
  { icon: Mic, name: "Podcast spaces" },
  { icon: Music, name: "Music production suites" },
];

export default function AboutPage() {
  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-white">
        <section className="bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 px-5 py-20 text-white">
          <div className="mx-auto max-w-7xl">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-indigo-300">
              About StudioSpace
            </p>

            <h1 className="max-w-3xl text-4xl font-bold leading-tight md:text-6xl">
              A space for every creative idea.
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-gray-300">
              StudioSpace brings creative people and studio owners together.
              Our goal is to make discovering and requesting creative spaces
              simpler, clearer, and more accessible.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/studios"
                className="rounded-lg bg-indigo-500 px-6 py-3 font-semibold text-white transition hover:bg-indigo-400"
              >
                Explore Studios
              </Link>

              <Link
                href="/register"
                className="rounded-lg border border-white/40 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
              >
                Join StudioSpace
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 py-16 md:grid-cols-2 md:items-center">
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-indigo-600">
              Our purpose
            </p>

            <h2 className="mb-5 text-3xl font-bold text-gray-900 md:text-4xl">
              Making creative spaces easier to find.
            </h2>

            <p className="mb-4 leading-8 text-gray-600">
              Finding the right place for a photoshoot, film production,
              podcast recording, or music session can take time. StudioSpace
              gives creators one place to discover available creative
              environments and compare important details.
            </p>

            <p className="leading-8 text-gray-600">
              We also help studio owners present their spaces, share their
              amenities and pricing, and manage booking requests through
              their own account.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-indigo-50 p-6">
              <Camera className="mb-4 h-9 w-9 text-indigo-600" />
              <h3 className="font-bold text-gray-900">For creators</h3>
              <p className="mt-2 text-sm leading-6 text-gray-600">
                Find spaces for your next project.
              </p>
            </div>

            <div className="rounded-2xl bg-purple-50 p-6">
              <Users className="mb-4 h-9 w-9 text-purple-600" />
              <h3 className="font-bold text-gray-900">For hosts</h3>
              <p className="mt-2 text-sm leading-6 text-gray-600">
                Share your studio with new customers.
              </p>
            </div>

            <div className="rounded-2xl bg-blue-50 p-6">
              <CalendarCheck className="mb-4 h-9 w-9 text-blue-600" />
              <h3 className="font-bold text-gray-900">Easy requests</h3>
              <p className="mt-2 text-sm leading-6 text-gray-600">
                Send and manage booking requests.
              </p>
            </div>

            <div className="rounded-2xl bg-amber-50 p-6">
              <ShieldCheck className="mb-4 h-9 w-9 text-amber-600" />
              <h3 className="font-bold text-gray-900">Clear details</h3>
              <p className="mt-2 text-sm leading-6 text-gray-600">
                Review rates and amenities before booking.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-gray-50 px-5 py-16">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto mb-10 max-w-2xl text-center">
              <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-indigo-600">
                Creative possibilities
              </p>

              <h2 className="text-3xl font-bold text-gray-900 md:text-4xl">
                Spaces for different kinds of creativity
              </h2>

              <p className="mt-4 leading-7 text-gray-600">
                Discover environments suited to a wide range of creative work.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((category) => {
                const Icon = category.icon;

                return (
                  <div
                    key={category.name}
                    className="rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm"
                  >
                    <Icon className="mx-auto mb-4 h-10 w-10 text-indigo-600" />
                    <h3 className="font-semibold text-gray-900">
                      {category.name}
                    </h3>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="flex gap-4 rounded-2xl border border-gray-200 p-6"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50">
                    <Icon className="h-6 w-6 text-indigo-600" />
                  </div>

                  <div>
                    <h3 className="mb-2 text-lg font-bold text-gray-900">
                      {feature.title}
                    </h3>
                    <p className="leading-7 text-gray-600">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="bg-indigo-950 px-5 py-16 text-center text-white">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-3xl font-bold md:text-4xl">
              Ready to find your creative space?
            </h2>

            <p className="mt-4 leading-7 text-indigo-100">
              Explore studios or create an account to share your own space
              with the creative community.
            </p>

            <Link
              href="/studios"
              className="mt-8 inline-block rounded-lg bg-white px-7 py-3 font-semibold text-indigo-950 transition hover:bg-indigo-100"
            >
              Explore Studios
            </Link>
          </div>
        </section>
      </main>

     
    </>
  );
}

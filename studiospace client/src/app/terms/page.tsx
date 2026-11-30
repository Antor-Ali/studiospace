import type { Metadata } from "next";
import Navbar from "@/app/components/Navbar";

export const metadata: Metadata = {
  title: "Terms of Service | StudioSpace",
  description:
    "The terms that govern your use of the StudioSpace platform.",
};

const sections = [
  {
    title: "Acceptance of these terms",
    body: [
      "By creating an account, listing a studio, or making a booking request on StudioSpace, you agree to these terms of service. If you do not agree, please do not use the platform.",
    ],
  },
  {
    title: "Your account",
    body: [
      "You must provide accurate and complete information when registering, and keep it up to date. You are responsible for all activity that happens under your account, so keep your password private.",
      "You must be at least 18 years old to make a booking request or publish a studio listing.",
    ],
  },
  {
    title: "Studio listings (hosts)",
    body: [
      "As a host, you confirm that you own or have the right to rent out every studio you list, and that your listing details, pricing, and images are accurate and do not infringe anyone else's rights.",
      "You are responsible for honoring accepted booking requests and for providing the space in the condition described in your listing.",
    ],
  },
  {
    title: "Bookings (customers)",
    body: [
      "A booking request is a request, not a confirmed reservation. A booking becomes confirmed when the host accepts it. The hourly rate, security deposit, and any other charges shown at the time of your request are the prices that apply.",
      "You agree to use the studio only for the agreed date and time, and to follow any house rules described in the listing.",
    ],
  },
  {
    title: "Cancellations and refunds",
    body: [
      "Cancellation and refund rules are shown during the booking process and in your booking details. Security deposits are returned according to those rules after the booking is completed, unless damage or other charges are reported by the host.",
    ],
  },
  {
    title: "Acceptable use",
    body: [
      "You agree not to post false listings, misuse other users' information, interfere with the platform, attempt to bypass fees by arranging payments outside StudioSpace, or use the service for any unlawful purpose.",
      "We may suspend or close accounts that break these rules or put other users at risk.",
    ],
  },
  {
    title: "Content and ownership",
    body: [
      "You keep ownership of the content you publish — your listings, descriptions, and images. By publishing them on StudioSpace, you give us permission to display them as part of operating the service.",
      "The StudioSpace name, logo, and platform design belong to StudioSpace and may not be used without permission.",
    ],
  },
  {
    title: "Disclaimers and liability",
    body: [
      "StudioSpace is a marketplace that connects studio hosts and customers. We do not own, operate, or control the studios listed, and we are not a party to the agreement between hosts and customers.",
      "The platform is provided 'as is' without warranties of any kind. To the extent permitted by law, StudioSpace is not liable for indirect or consequential damages arising from use of the platform or bookings made through it.",
    ],
  },
  {
    title: "Changes to these terms",
    body: [
      "We may update these terms from time to time. When we do, we will revise the date at the top of this page. Continuing to use StudioSpace after changes means you accept the updated terms.",
    ],
  },
];

export default function TermsPage() {
  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-white">
        <section className="bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 px-5 py-16 text-white">
          <div className="mx-auto max-w-3xl">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-indigo-300">
              Legal
            </p>

            <h1 className="text-4xl font-bold md:text-5xl">
              Terms of Service
            </h1>

            <p className="mt-4 text-sm text-gray-400">
              Last updated: November 27, 2026
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-3xl px-5 py-14">
          <p className="leading-8 text-gray-600">
            These terms govern your use of StudioSpace, from creating an
            account to publishing a studio or requesting a booking. Please
            read them carefully.
          </p>

          <div className="mt-10 space-y-10">
            {sections.map((section) => (
              <div key={section.title}>
                <h2 className="text-xl font-bold text-gray-900">
                  {section.title}
                </h2>

                {section.body.map((paragraph) => (
                  <p key={paragraph} className="mt-3 leading-8 text-gray-600">
                    {paragraph}
                  </p>
                ))}
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-2xl bg-gray-50 p-6">
            <h2 className="text-lg font-bold text-gray-900">
              Questions?
            </h2>
            <p className="mt-2 leading-7 text-gray-600">
              If anything in these terms is unclear, email us at{" "}
              <a
                href="mailto:support@studiospace.com"
                className="font-semibold text-indigo-600 underline"
              >
                support@studiospace.com
              </a>
              .
            </p>
          </div>
        </section>
      </main>
    </>
  );
}

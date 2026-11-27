import type { Metadata } from "next";
import Navbar from "@/app/components/Navbar";

export const metadata: Metadata = {
  title: "Privacy Policy | StudioSpace",
  description:
    "Learn how StudioSpace collects, uses, and protects your personal information.",
};

const sections = [
  {
    title: "Information we collect",
    body: [
      "When you create an account, we collect your name, email address, and password. When you publish a studio, we store the listing details you provide, such as the title, description, location, pricing, amenities, and image URLs.",
      "When you request a booking, we store the booking details including the studio, date, time, and pricing shown to you at the time of the request.",
      "When you subscribe to our newsletter, we store the email address you submit.",
    ],
  },
  {
    title: "How we use your information",
    body: [
      "We use your information to operate the platform: creating and securing your account, displaying studio listings, processing booking requests, showing hosts and customers their booking history, and sending service-related notifications.",
      "We may use your email address to send important updates about your account or bookings, and — only if you subscribe — studio inspiration and platform news. You can unsubscribe from marketing messages at any time.",
    ],
  },
  {
    title: "How we share information",
    body: [
      "Booking information is shared with the relevant parties: the studio host receives your booking details so they can accept or decline your request, and you can see the host's listing details.",
      "We do not sell your personal information. We only share data where necessary to provide the service, to comply with the law, or to protect the rights and safety of our users.",
    ],
  },
  {
    title: "Cookies and sessions",
    body: [
      "StudioSpace uses a session cookie to keep you signed in and to protect your account. Without this cookie you will be asked to log in again on your next visit.",
      "We do not use third-party advertising cookies on this platform.",
    ],
  },
  {
    title: "Data security and retention",
    body: [
      "Passwords are stored only as hashed values and are never readable by our staff. Access to booking and listing data is limited to the account that owns it.",
      "We keep your information for as long as your account is active or as needed to provide the service. You can request deletion of your account and associated data at any time.",
    ],
  },
  {
    title: "Your rights",
    body: [
      "You can review and update your account details at any time from your account. You may also request a copy of the data we hold about you, or ask us to delete it, by contacting us.",
    ],
  },
  {
    title: "Children's privacy",
    body: [
      "StudioSpace is not directed at children under 13, and we do not knowingly collect personal information from them. If you believe a child has provided us with information, contact us and we will remove it.",
    ],
  },
  {
    title: "Changes to this policy",
    body: [
      "We may update this privacy policy from time to time. When we do, we will revise the date at the top of this page. Continued use of the platform after changes means you accept the updated policy.",
    ],
  },
];

export default function PrivacyPage() {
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
              Privacy Policy
            </h1>

            <p className="mt-4 text-sm text-gray-400">
              Last updated: November 27, 2026
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-3xl px-5 py-14">
          <p className="leading-8 text-gray-600">
            This privacy policy explains what StudioSpace collects, why we
            collect it, and the choices you have. We keep it as short and
            clear as we can — if anything is unclear, please contact us.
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
              Contact
            </h2>
            <p className="mt-2 leading-7 text-gray-600">
              Questions about your privacy or this policy? Email us at{" "}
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

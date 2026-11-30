
import Link from "next/link";
import { ShieldCheck, BadgeCheck, Wrench, Headset } from "lucide-react";

const benefits = [
  { icon: ShieldCheck, title: "Protected Bookings", description: "Clear booking policies and transparent reservation details." },
  { icon: BadgeCheck, title: "Verified Profiles", description: "Build confidence through clear host and creator profiles." },
  { icon: Wrench, title: "Equipment Safety", description: "Respectful workspace guidelines and equipment care." },
  { icon: Headset, title: "Creator Support", description: "Get help when you need assistance with your booking." },
];

export default function HostGuarantee() {
  return (
    <section className="section host-section" id="about">
      <div className="host-content">
        <span className="eyebrow">BUILT FOR CREATORS</span>
        <h2>Your Space. Your Rules. <span>Our Community.</span></h2>
        <p>
          StudioSpace brings studio owners and creative professionals
          together in one trusted marketplace.
        </p>

        <Link href="/add-studio" className="btn-primary">
          Become a Host ↗
        </Link>
      </div>

      <div className="benefits-grid">
        {benefits.map((item) => {
          const Icon = item.icon;

          return (
            <div className="benefit-card" key={item.title}>
              <Icon size={28} />
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

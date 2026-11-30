
import { Search, Clock, CalendarCheck, Clapperboard } from "lucide-react";

const steps = [
  { icon: Search, title: "Discover Spaces", description: "Explore creative studios that match your vision." },
  { icon: Clock, title: "Select Shoot Hours", description: "Choose the date and hours that suit your project." },
  { icon: CalendarCheck, title: "Book Instantly", description: "Reserve your workspace with transparent pricing." },
  { icon: Clapperboard, title: "Create & Produce", description: "Show up, get inspired, and bring your ideas to life." },
];

export default function HowItWorks() {
  return (
    <section className="section how-section" id="how-it-works">
      <div className="section-heading centered">
        <div>
          <span className="eyebrow">SIMPLE PROCESS</span>
          <h2>From Idea to <span>Creation.</span></h2>
          <p>Four simple steps to your next creative project.</p>
        </div>
      </div>

      <div className="steps-grid">
        {steps.map((step, index) => {
          const Icon = step.icon;

          return (
            <div className="step-card" key={step.title}>
              <span className="step-number">0{index + 1}</span>
              <div className="step-icon"><Icon size={29} /></div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

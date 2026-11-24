
import Link from "next/link";
import {
  Camera, Film, Mic2, Music2, Palette
} from "lucide-react";

const categories = [
  { name: "Photo Studios", value: "Photo Studio", icon: Camera, number: "01" },
  { name: "Film Stages", value: "Film Stage", icon: Film, number: "02" },
  { name: "Podcast Rooms", value: "Podcast Lounge", icon: Mic2, number: "03" },
  { name: "Music Suites", value: "Music Suite", icon: Music2, number: "04" },
  { name: "Art Workshops", value: "Workshop", icon: Palette, number: "05" },
];

export default function Categories() {
  return (
    <section className="section categories-section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">EXPLORE BY CATEGORY</span>
          <h2>Find Your Perfect <span>Creative Space.</span></h2>
          <p>Every idea deserves the right environment.</p>
        </div>
      </div>

      <div className="category-grid">
        {categories.map((category) => {
          const Icon = category.icon;

          return (
            <Link
              key={category.value}
              href={`/studios?category=${encodeURIComponent(category.value)}`}
              className="category-card"
            >
              <span className="category-number">{category.number}</span>
              <Icon size={34} strokeWidth={1.5} />
              <h3>{category.name}</h3>
              <span className="category-explore">Explore spaces ↗</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

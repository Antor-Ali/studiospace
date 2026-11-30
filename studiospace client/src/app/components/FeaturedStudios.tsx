
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin, Star } from "lucide-react";
import WishlistButton from "@/components/WishlistButton";

interface Studio {
  _id: string;
  title: string;
  category: string;
  hourlyRate: number;
  location: string;
  imageUrl: string;
  rating: number;
}

export default function FeaturedStudios() {
  const [studios, setStudios] = useState<Studio[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchStudios = async () => {
      try {
        const api =
          process.env.NEXT_PUBLIC_API_URL ||
          "http://localhost:5000/api";

        const response = await fetch(`${api}/studios?limit=6`);

        if (!response.ok) throw new Error("Failed to fetch studios");

        const result = await response.json();

        setStudios(
          [...(result.studios || [])]
            .sort((a: Studio, b: Studio) => b.rating - a.rating)
            .slice(0, 6)
        );
      } catch (err) {
        console.error(err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchStudios();
  }, []);

  return (
    <section className="section featured-section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">CURATED CREATIVE SPACES</span>
          <h2>Spaces That Inspire <span>Great Work.</span></h2>
          <p>Discover creative environments for your next project.</p>
        </div>

        <Link href="/studios" className="text-link">
          Explore All Studios <ArrowUpRight size={18} />
        </Link>
      </div>

      {loading ? (
        <div className="studio-grid">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div className="studio-skeleton" key={item} />
          ))}
        </div>
      ) : error ? (
        <div className="empty-state">
          <h3>Unable to load studios</h3>
          <p>Please check your server connection and try again.</p>
        </div>
      ) : studios.length === 0 ? (
        <div className="empty-state">
          <h3>Your next creative space starts here.</h3>
          <p>There are no studio listings yet. Be the first host!</p>
          <Link href="/add-studio" className="btn-primary">
            List Your Studio
          </Link>
        </div>
      ) : (
        <div className="studio-grid">
          {studios.map((studio) => (
            <article className="studio-card" key={studio._id}>
              <div className="studio-image">
                <img src={studio.imageUrl} alt={studio.title} />
                <span className="category-badge">{studio.category}</span>
                <div className="absolute right-3 top-3">
                  <WishlistButton studioId={studio._id} />
                </div>
              </div>

              <div className="studio-info">
                <div className="studio-title-row">
                  <h3>{studio.title}</h3>
                  <span className="rating">
                    <Star size={15} fill="currentColor" />
                    {studio.rating.toFixed(1)}
                  </span>
                </div>

                <p className="studio-location">
                  <MapPin size={15} /> {studio.location}
                </p>

                <div className="studio-bottom">
                  <div>
                    <strong>৳{studio.hourlyRate}</strong>
                    <span> / hr</span>
                  </div>

                  <Link
                    href={`/studios/${studio._id}`}
                    className="view-button"
                  >
                    View Details <ArrowUpRight size={16} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}


"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation, EffectFade } from "swiper/modules";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import "swiper/css/effect-fade";

const slides = [
  {
    title: "Your Vision Deserves a Better Space.",
    subtitle:
      "Discover inspiring photography studios and creative spaces built for your next big idea.",
    image:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72",
    label: "FIND YOUR CREATIVE SPACE",
  },
  {
    title: "Make Every Frame Count.",
    subtitle:
      "Find professional production stages and photography spaces for unforgettable projects.",
    image:
      "https://images.unsplash.com/photo-1492619375914-88005aa9e8fb",
    label: "CREATE WITHOUT LIMITS",
  },
  {
    title: "Sound Better. Create Bigger.",
    subtitle:
      "Book inspiring podcast lounges and music suites designed for creators.",
    image:
      "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04",
    label: "YOUR NEXT CREATION STARTS HERE",
  },
];

// `useSyncExternalStore` lets us render `false` on the server and during
// hydration (matching the server HTML), then flip to `true` afterwards —
// without a setState call inside an effect.
const emptySubscribe = () => () => {};

export default function HeroSlider() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  return (
    <section className="hero">
      {mounted && (
        <Swiper
          modules={[Autoplay, Pagination, Navigation, EffectFade]}
          effect="fade"
          autoplay={{
            delay: 5000,
            disableOnInteraction: false,
          }}
          pagination={{ clickable: true }}
          navigation={{
            prevEl: ".hero-prev",
            nextEl: ".hero-next",
          }}
          loop
          className="hero-swiper"
        >
          {slides.map((slide) => (
            <SwiperSlide key={slide.label}>
              <div
                className="hero-slide"
                style={{
                  backgroundImage: `linear-gradient(90deg, rgba(12,15,18,.88), rgba(12,15,18,.25)), url(${slide.image}?auto=format&fit=crop&w=2000&q=85)`,
                }}
              >
                <div className="hero-content">
                  <span className="hero-label">{slide.label}</span>

                  <h1>{slide.title}</h1>

                  <p>{slide.subtitle}</p>

                  <div className="hero-buttons">
                    <Link href="/studios" className="btn-primary">
                      Explore Studios <ArrowRight size={18} />
                    </Link>

                    <Link href="/add-studio" className="btn-outline">
                      Host Your Space
                    </Link>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      )}

      <button className="hero-arrow hero-prev" aria-label="Previous slide">
        <ChevronLeft />
      </button>

      <button className="hero-arrow hero-next" aria-label="Next slide">
        <ChevronRight />
      </button>
    </section>
  );
}

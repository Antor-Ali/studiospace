import dotenv from "dotenv";
import mongoose from "mongoose";
import Studio from "../src/models/Studio";

dotenv.config();

const img = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&q=80`;

/**
 * One-off demo seed: inserts sample studios owned by the existing account
 * so the site has content. Skips if any studio already exists (never
 * overwrites real data).
 */
async function main() {
  const uri = process.env.MONGODB_URI;

  if (!uri) throw new Error("MONGODB_URI missing");
  if (!uri.endsWith("/studiospace")) {
    throw new Error(
      "MONGODB_URI does not end with /studiospace — refusing to seed " +
        "the wrong database."
    );
  }

  await mongoose.connect(uri);
  console.log("Connected DB:", mongoose.connection.db?.databaseName);

  const existing = await Studio.countDocuments();
  if (existing > 0) {
    console.log(`Studios collection already has ${existing} document(s) — nothing to seed.`);
    await mongoose.disconnect();
    return;
  }

  const owner = await mongoose.connection.db!
    .collection("users")
    .findOne({ email: "mohammodantoralijuly@gmail.com" });

  if (!owner) {
    throw new Error("Owner account not found in studiospace.users");
  }

  const ownerId = owner._id;

  const studios = [
    {
      title: "Lumina Photo Studio",
      category: "Photo Studio",
      hourlyRate: 650,
      securityDeposit: 2000,
      maxCapacity: 10,
      location: "Dhanmondi 27, Dhaka, Bangladesh",
      imageUrl: img("photo-1492619375914-88005aa9e8fb"),
      images: [
        img("photo-1542038784456-1ea8e935640e"),
        img("photo-1571330735066-03aaa9429d89"),
      ],
      amenities: [
        "Wi-Fi",
        "Air Conditioning",
        "Lighting Equipment",
        "Parking",
        "Restroom",
      ],
      overview:
        "A daylight-friendly photography studio with adjustable softbox lighting, seamless paper backdrops, and a dedicated makeup corner. Perfect for portraits, product shoots, and fashion editorials.",
      rating: 4.8,
      ownerName: owner.name,
      ownerEmail: owner.email,
      ownerId,
    },
    {
      title: "FrameForge Film Stage",
      category: "Film Stage",
      hourlyRate: 1200,
      securityDeposit: 5000,
      maxCapacity: 25,
      location: "Mirpur DOHS, Dhaka, Bangladesh",
      imageUrl: img("photo-1485846234645-a62644f84728"),
      images: [
        img("photo-1478720568477-152d9b164e26"),
        img("photo-1600607687939-ce8a6c25118c"),
      ],
      amenities: [
        "Wi-Fi",
        "Air Conditioning",
        "Soundproofing",
        "Parking",
        "Restroom",
        "Kitchen",
        "Projector",
      ],
      overview:
        "A 2,000 sq ft black-box stage with grid rigging, cyclorama wall, and three-phase power for lighting rigs. Built for short films, commercials, and music video productions.",
      rating: 4.9,
      ownerName: owner.name,
      ownerEmail: owner.email,
      ownerId,
    },
    {
      title: "EchoRoom Podcast Lounge",
      category: "Podcast Lounge",
      hourlyRate: 450,
      securityDeposit: 1500,
      maxCapacity: 6,
      location: "Banani 11, Dhaka, Bangladesh",
      imageUrl: img("photo-1589903308904-1010c2294adc"),
      images: [
        img("photo-1590602847861-f357a9332bbc"),
        img("photo-1478737270239-2f02b77fc618"),
      ],
      amenities: ["Wi-Fi", "Air Conditioning", "Soundproofing", "Restroom"],
      overview:
        "A cozy, acoustically treated lounge with four Shure-style condenser mics, a four-channel interface, and a round-table setup. Ideal for podcasts, interviews, and voice-over work.",
      rating: 4.7,
      ownerName: owner.name,
      ownerEmail: owner.email,
      ownerId,
    },
    {
      title: "BeatLab Music Suite",
      category: "Music Suite",
      hourlyRate: 800,
      securityDeposit: 3000,
      maxCapacity: 8,
      location: "Sector 7, Uttara, Dhaka, Bangladesh",
      imageUrl: img("photo-1598488035139-bdbb2231ce04"),
      images: [
        img("photo-1516280440614-37939bbacd81"),
        img("photo-1505740420928-5e560c06d30e"),
      ],
      amenities: [
        "Wi-Fi",
        "Air Conditioning",
        "Soundproofing",
        "Parking",
        "Restroom",
        "Kitchen",
      ],
      overview:
        "A fully treated recording suite with monitor speakers, MIDI controller, drum kit, and an isolated vocal booth. Comes with an engineer available on request for tracking and mixing sessions.",
      rating: 4.6,
      ownerName: owner.name,
      ownerEmail: owner.email,
      ownerId,
    },
    {
      title: "Maker's Bench Workshop",
      category: "Workshop",
      hourlyRate: 350,
      securityDeposit: 1000,
      maxCapacity: 12,
      location: "Mohammadpur, Dhaka, Bangladesh",
      imageUrl: img("photo-1452860606245-08befc0ff44b"),
      images: [img("photo-1524178232363-1fb2b075b655")],
      amenities: ["Wi-Fi", "Air Conditioning", "Parking", "Restroom", "Kitchen"],
      overview:
        "A hands-on creative workshop space with large communal benches, hand tools, and display walls. Great for craft classes, design sprints, and small meetups.",
      rating: 4.5,
      ownerName: owner.name,
      ownerEmail: owner.email,
      ownerId,
    },
    {
      title: "Golden Hour Photo Studio",
      category: "Photo Studio",
      hourlyRate: 750,
      securityDeposit: 2500,
      maxCapacity: 8,
      location: "Gulshan 2, Dhaka, Bangladesh",
      imageUrl: img("photo-1497366754035-f200968a6e72"),
      images: [
        img("photo-1497366811353-6870744d04b2"),
        img("photo-1542038784456-1ea8e935640e"),
      ],
      amenities: [
        "Wi-Fi",
        "Air Conditioning",
        "Lighting Equipment",
        "Parking",
        "Restroom",
        "Projector",
      ],
      overview:
        "A bright loft-style studio with floor-to-ceiling windows for natural light, a client lounge, and a wall-to-wall infinity corner. A favourite for lifestyle brands and lookbook shoots.",
      rating: 4.9,
      ownerName: owner.name,
      ownerEmail: owner.email,
      ownerId,
    },
  ];

  const inserted = await Studio.insertMany(studios);
  console.log(`Seeded ${inserted.length} studios into ${mongoose.connection.db?.databaseName}.studios`);

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("SEED FAILED:", err.message);
  process.exit(1);
});

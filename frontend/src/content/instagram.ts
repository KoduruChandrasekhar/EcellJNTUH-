import { instagramPostSchema, parseContent } from "./schema";
import { z } from "zod";

/**
 * The club's Instagram feed, mirrored onto the site.
 *
 * **This file is normally generated** — `scripts/sync-instagram.mjs` rewrites it wholesale
 * and a GitHub Action runs that script every ten minutes.
 *
 * The entries below were seeded by hand, because the Instagram access token does not exist
 * yet (see docs/INSTAGRAM_FEED.md for what the social team needs to do). They are in the
 * exact shape the script produces, so the first real sync replaces them cleanly and
 * nothing here needs unpicking. Until then the homepage shows real posts rather than a
 * fallback.
 *
 * Images are local copies, not Instagram URLs: the CDN links are signed and expire within
 * days, so a stored URL would turn into a broken image.
 */
export const instagramPosts = parseContent(
  z.array(instagramPostSchema),
  [
    {
      id: "Dhft5v3kTws",
      permalink: "https://www.instagram.com/p/Dhft5v3kTws/",
      caption:
        "Two days of industry exposure: quantum processors and incubation plans at Quantum Valley, Amaravati's development through the APCRDA's 3D digital twin, and the launch of Red Balloon Aerospace at Vignan University.",
      mediaType: "CAROUSEL_ALBUM",
      image: "/images/instagram/Dhft5v3kTws.webp",
      width: 640,
      height: 485,
      postedAt: "2026-12-28T12:00:00+05:30",
    },
    {
      id: "DhDQBq8Ehrh",
      permalink: "https://www.instagram.com/p/DhDQBq8Ehrh/",
      caption:
        "No investors? No problem. Your first investment doesn't have to come from someone else. Start small, find customers, reinvest and repeat.",
      mediaType: "CAROUSEL_ALBUM",
      image: "/images/instagram/DhDQBq8Ehrh.webp",
      width: 516,
      height: 640,
      postedAt: "2026-12-17T12:00:00+05:30",
    },
    {
      id: "DfMtTGVtkBA",
      permalink: "https://www.instagram.com/reel/DfMtTGVtkBA/",
      caption:
        "Leading the charge, raising the bar and taking E-Cell to greater heights. Meet our President — Naishika, the one calling the shots.",
      mediaType: "VIDEO",
      image: "/images/instagram/DfMtTGVtkBA.webp",
      width: 640,
      height: 360,
      postedAt: "2026-11-01T12:00:00+05:30",
    },
    // Times are placeholder noon throughout: the logged-out grid gives the day a post went
    // up but never the time, and a made-up time would read as fact. The real sync replaces
    // all of these with the API's own timestamps.
    {
      id: "DfKJDITNAp3",
      permalink: "https://www.instagram.com/reel/DfKJDITNAp3/",
      caption:
        "From ideas to execution, from vision to action. Meet our new Vice President — Supraja, leading the way forward.",
      mediaType: "VIDEO",
      image: "/images/instagram/DfKJDITNAp3.webp",
      width: 640,
      height: 360,
      postedAt: "2026-10-31T12:00:00+05:30",
    },
  ],
  "instagram.ts",
);

/**
 * When the sync last ran. Null while the feed is hand-seeded — the script sets a real
 * timestamp, so this staying null is how you can tell the automation has never run.
 */
export const instagramSyncedAt: string | null = null;

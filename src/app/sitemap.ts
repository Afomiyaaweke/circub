import type { MetadataRoute } from "next";
import { db } from "@/lib/db";

// v238 SEO: the sitemap points at the REAL production origin.
// History: v114 shipped https://circub.vercel.app, an alias that redirects;
// v238 pointed at the then-canonical host; v281 moved the BASE to
// https://mudayi.vercel.app (project renamed circubAwd -> mudayi). Every
// URL a search engine read from the old sitemap pointed at a redirecting
// domain instead of the canonical one - the classic way to tell Google to
// index "the other site". All URLs below are canonical now.
//
// v238 also makes the sitemap DYNAMIC: every registered talent gets their
// public /g/<username> profile page (server-rendered, per-talent metadata,
// ratings and specialties) listed, so Google can index the actual research
// panel - one extra indexed page per talent. Static pages + /help round out
// the list. If the DB hiccups, the static list is returned untouched so the
// route can never 500.
// v281: BASE moved to https://mudayi.vercel.app - the Vercel project
// was renamed circubAwd -> mudayi, circubawd.vercel.app now only
// 307-redirects to it, and a sitemap of redirecting URLs is the classic
// way to tell Google to index "the other site".
const BASE = "https://mudayi.vercel.app";

// Query the LIVE database on every request (v239): the route was being
// prerendered at build time, so talents registered after a deploy only
// showed up in the sitemap on the NEXT deploy.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${BASE}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${BASE}/help`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 0.8,
    },
    {
      url: `${BASE}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${BASE}/privacy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${BASE}/terms`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  try {
    // Public talent profile pages: server-rendered, indexable, with real
    // per-talent metadata (name, role, location, rating). Only registered
    // talents with a username get a page, matching what /g/<username> serves.
    const talents = await db.user.findMany({
      where: { isGuide: true, username: { not: null } },
      select: { username: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
      take: 5000,
    });
    return [
      ...staticRoutes,
      ...talents.map((t) => ({
        url: `${BASE}/g/${t.username}`,
        lastModified: t.updatedAt ?? now,
        changeFrequency: "weekly" as const,
        priority: 0.6,
      })),
    ];
  } catch {
    return staticRoutes;
  }
}

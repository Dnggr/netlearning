import type { MetadataRoute } from "next";
import { ready } from "@/content";
import { packetJobs } from "@/packet/jobs";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({
    url: `${SITE.url}${path}`,
    changeFrequency: "monthly",
    priority,
  });
  return [
    page("", 1),
    page("/start", 0.9),
    page("/courses", 0.9),
    page("/grown-ups", 0.8),
    page("/today", 0.8),
    page("/cases", 0.7),
    page("/teacher-pack", 0.6),
    page("/tips", 0.6),
    page("/activities", 0.7),
    page("/daily", 0.6),
    page("/lab", 0.9),
    page("/packet-tracer", 0.9),
    ...packetJobs.map((j) => page(`/packet-tracer/${j.slug}`, 0.7)),
    page("/exam", 0.7),
    page("/glossary", 0.7),
    page("/search", 0.5),
    page("/progress", 0.4),
    ...ready.flatMap((m) => [
      page(`/learn/${m.slug}`, 0.8),
      ...m.lessons.map((l) => page(`/learn/${m.slug}/${l.slug}`, 0.7)),
      page(`/learn/${m.slug}/quiz`, 0.5),
    ]),
  ];
}

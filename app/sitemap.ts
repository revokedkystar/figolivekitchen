import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

// Add each new public route here.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${siteUrl}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/legal`, changeFrequency: "yearly", priority: 0.3 },
  ];
}

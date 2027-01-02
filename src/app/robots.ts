import type { MetadataRoute } from "next";
import { siteHref } from "@/content";

/** Everything is open to a crawler but the routes behind the pages. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: "/api/",
    },
    sitemap: siteHref("/sitemap.xml"),
  };
}

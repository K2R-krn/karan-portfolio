import type { MetadataRoute } from "next";
import { projectPages, siteHref } from "@/content";

/**
 * Every page of the site, in the order a visitor meets them. The project
 * pages are taken from the content, so a new project is listed the moment
 * it has a page. No last-changed date: I don't have an honest one.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/projects",
    ...projectPages.map((page) => `/projects/${page.slug}`),
    "/work",
    "/research",
    "/about",
    "/contact",
  ];

  return paths.map((path) => ({ url: siteHref(path) }));
}

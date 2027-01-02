/**
 * Where the site lives, in one place. The metadata base, every canonical
 * address, the Open Graph tags, the sitemap and robots all read it from
 * here, so moving the site to its own domain is this one line.
 */
export const siteUrl = "https://karan-portfolio-five.vercel.app";

/**
 * The picture a shared link shows. One for the whole site: the name, the
 * orange cursor, and the photo it turns into pixels. It is a file in
 * public, shot once from reference/preview-image.html, which is where to
 * change it; the alt text is what a screen reader hears in place of it
 * where a link preview reads its image out.
 */
export const preview = {
  path: "/og.jpg",
  width: 1200,
  height: 630,
  alt: "Karan, software engineer, looking out of a window. An orange cursor turns part of the photo into pixels.",
} as const;

/**
 * The site's full address for one of its pages, for a tag that needs it.
 * The home page is the bare address, with nothing after it, which is what
 * Next writes as its canonical address too.
 */
export function siteHref(path: string): string {
  return path === "/" ? siteUrl : new URL(path, siteUrl).href;
}

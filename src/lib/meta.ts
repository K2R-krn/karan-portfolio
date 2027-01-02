import type { Metadata } from "next";
import { fullName, preview } from "@/content";

/** The one preview image, written the way both card formats want it. */
const images = [
  {
    url: preview.path,
    width: preview.width,
    height: preview.height,
    alt: preview.alt,
  },
];

type Page = {
  /** What the browser tab says, and the heading of a shared link. */
  readonly title: string;
  readonly description: string;
  /**
   * The page's own address, from the root: its canonical address, and the
   * one the card points at. Null where the page has no address of its own
   * to be the canonical of, which is the page for a wrong address: Next
   * marks that one noindex itself, because it answers 404.
   */
  readonly path: string | null;
};

/**
 * Every page's tags, written once. Open Graph and Twitter are spelled out
 * on each page rather than inherited: a page that sets openGraph at all
 * replaces the whole of it, picture included, so each page carries its own.
 *
 * Addresses are left relative. Next makes them absolute against
 * metadataBase, which is the site's one address.
 */
export function pageMeta({ title, description, path }: Page): Metadata {
  return {
    title,
    description,
    alternates: path ? { canonical: path } : undefined,
    openGraph: {
      title,
      description,
      url: path ?? undefined,
      siteName: fullName,
      type: "website",
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images,
    },
  };
}

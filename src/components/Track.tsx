"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { track, type Kind } from "@/lib/track";
import { claimed } from "./Grow";

/**
 * Records what a visitor did, and shows nothing at all. It is mounted once
 * in the root layout, so there is one of it for the whole site: one first
 * event a load, one event for every move after it, and one listener for
 * every click anywhere on the site.
 *
 * What it has to remember is remembered here, beside the component and not
 * inside it: in development React starts every effect twice, and a ref would
 * be new each time. These are new on a real page load and on nothing else,
 * so each event goes out exactly once.
 */

/** True once the first event of this load has been settled. */
let started = false;

/** The page whose event has gone out. Back and Forward change it too. */
let seen: string | null = null;

/** A browser that loads a page before it is asked for says so here. */
type Early = Document & { readonly prerendering?: boolean };

/**
 * Runs once the page is really in front of somebody. A page the browser
 * loaded ahead of time is not a visit until it is shown, and it may never
 * be shown at all.
 */
function whenShown(run: () => void): void {
  if ((document as Early).prerendering) {
    document.addEventListener("prerenderingchange", run, { once: true });
    return;
  }
  run();
}

/**
 * What the first event of a load is. Somebody arriving is a visit; a reload,
 * or a page reached from this site, is one more move inside a visit, because
 * opening the page for a wrong address and leaving it again are both full
 * page loads.
 */
function first(): Kind {
  const [nav] = performance.getEntriesByType("navigation");
  if ((nav as PerformanceNavigationTiming | undefined)?.type === "reload") {
    return "page";
  }
  const last = document.referrer;
  if (last) {
    try {
      if (new URL(last).host === location.host) return "page";
    } catch {
      /* A referrer we cannot read is not this site. */
    }
  }
  return "visit";
}

/** The longest label we send. The route cuts to the same length. */
const LABEL = 80;

/** The words of a link or a button, without the parts nobody is to read. */
function words(el: Element): string {
  const copy = el.cloneNode(true) as HTMLElement;
  for (const gone of copy.querySelectorAll('[aria-hidden="true"],[hidden]')) {
    gone.remove();
  }
  return (copy.textContent ?? "").replace(/\s+/g, " ").trim();
}

/**
 * Where a link goes, short enough to read in a list: the path on this site,
 * or the host and path of another. Null where it is an address rather than
 * a page, and empty where there is nothing worth saying.
 */
function goes(link: HTMLAnchorElement): string | null {
  let url: URL;
  try {
    url = new URL(link.href, location.href);
  } catch {
    return "";
  }
  /* An address is never recorded, here or anywhere. */
  if (url.protocol === "mailto:" || url.protocol === "tel:") return null;
  if (url.protocol !== "http:" && url.protocol !== "https:") return "";
  if (url.host === location.host) {
    return `${url.pathname}${url.search}${url.hash}`;
  }
  return `${url.host}${url.pathname}`.replace(/\/$/, "");
}

/**
 * What one click is recorded as: the words of the thing clicked, and where a
 * link goes after them. Something whose words are long, or change with the
 * width of the screen, carries a short name in data-track and is recorded by
 * that instead.
 */
function name(el: HTMLElement): string {
  const own = el.closest<HTMLElement>("[data-track]")?.dataset.track?.trim();
  let said = own || words(el);

  if (el instanceof HTMLAnchorElement) {
    const to = goes(el);
    /* The words of a mailto link are the address itself, so such a link is
       only ever this one word. */
    if (to === null) said = "Email";
    else if (to) said = said ? `${said} > ${to}` : to;
  }

  return said.slice(0, LABEL);
}

/**
 * One click, wherever it landed. Nothing here touches the event: no link,
 * button or key does anything different because of this.
 */
function onClick(event: MouseEvent): void {
  /* The colour of a page being opened swallows every click under it. A
     click that does nothing is not a click on anything. */
  if (claimed()) return;

  const start = event.target;
  if (!(start instanceof Element)) return;
  const el = start.closest<HTMLElement>("a[href],button");
  if (!el) return;

  /* Of the other buttons on a mouse, only the middle one opens a link. */
  if (event.type === "auxclick" && (event.button !== 1 || !(el instanceof HTMLAnchorElement))) {
    return;
  }

  const label = name(el);
  if (label) track({ type: "click", label });
}

export default function Track() {
  const path = usePathname();

  /* The first page of a load, and every change of the path after it: a link,
     a typed word, Back and Forward all come through here. A change of only
     the ? or the # part is not a move between pages, and usePathname does
     not see one. */
  useEffect(() => {
    if (!started) {
      started = true;
      seen = path;
      const kind = first();
      whenShown(() => track({ type: kind, path }));
      return;
    }
    if (seen === path) return;
    seen = path;
    track({ type: "page", path });
  }, [path]);

  /* Clicks are listened for on the document, as they are caught on the way
     down: the colour of a page being opened listens on the window, which is
     one step further out, so the clicks it swallows never reach here. */
  useEffect(() => {
    document.addEventListener("click", onClick, true);
    document.addEventListener("auxclick", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("auxclick", onClick, true);
    };
  }, []);

  return null;
}

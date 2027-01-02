/**
 * The browser side of tracking: one way to send one event to /api/track.
 *
 * Nothing a visitor sees depends on this. It never throws, never waits for an
 * answer and never holds anything up, and it stores nothing in the browser:
 * no cookie, no localStorage, no sessionStorage. What it has to remember for
 * one page load it remembers in memory, and a reload works it out again.
 */

/** Where an event goes. */
const WHERE = "/api/track";

/** The only things we record. The route knows the same list. */
export type Kind =
  | "visit"
  | "page"
  | "click"
  | "typed"
  | "resume_open"
  | "resume_download";

/** One thing a visitor did. Everything else in the row is the route's own. */
export type Event = {
  readonly type: Kind;
  /** The page it happened on. The address now, unless it is said here. */
  readonly path?: string;
  /** What was clicked, or the word that was typed. */
  readonly label?: string | null;
  /** Whether a typed word found a page. Nothing on every other type. */
  readonly found?: boolean | null;
};

/** A ref the route will keep. Anything else is dropped before it is sent. */
const SLUG = /^[a-z0-9-]{1,40}$/;

/** The longest a ref may be, the "from-" in front of a host included. */
const REF_LIMIT = 40;

/** The machine this site is being read on is the one it is written on. */
function home(host: string): boolean {
  return (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "::1" ||
    host === "[::1]"
  );
}

/**
 * Whether anything is sent at all, worked out once a load. On localhost
 * nothing is, so my own clicking about while I build the site is not a
 * visit; ?track=on on the address turns it on for that one load, to see the
 * events really arrive.
 */
let sends: boolean | null = null;

function sending(): boolean {
  if (sends === null) {
    sends =
      !home(location.hostname) ||
      new URLSearchParams(location.search).get("track") === "on";
  }
  return sends;
}

/**
 * Where this visit came from: ?ref= on the address if it is a short slug,
 * or the site the visitor followed a link from. Worked out once a load and
 * sent with every event of it, because only the first page has either.
 */
function readRef(): string | null {
  const asked = new URLSearchParams(location.search).get("ref");
  if (asked) {
    const slug = asked.trim().toLowerCase();
    if (SLUG.test(slug)) return slug;
  }

  const last = document.referrer;
  if (!last) return null;
  try {
    const host = new URL(last).host.toLowerCase();
    /* A move inside this site is not where the visit came from. */
    if (!host || host === location.host.toLowerCase()) return null;
    const name = `from-${host.replace(/^www\./, "").replace(/\./g, "-")}`
      /* A port leaves a colon behind, and a punycode host an underscore. */
      .replace(/[^a-z0-9-]/g, "-")
      .slice(0, REF_LIMIT);
    return SLUG.test(name) ? name : null;
  } catch {
    return null;
  }
}

let from: string | null | undefined;

function ref(): string | null {
  if (from === undefined) from = readRef();
  return from;
}

/**
 * Sends one event and returns at once. sendBeacon hands it to the browser,
 * which sees it out even if the page is on its way away; where there is no
 * sendBeacon, or it will not take this one, a keepalive fetch does the same
 * job. Either way nothing is waited for and nothing is read back.
 */
export function track(event: Event): void {
  try {
    if (!sending()) return;

    const body = JSON.stringify({
      type: event.type,
      path: event.path ?? location.pathname,
      label: event.label ?? null,
      found: event.found ?? null,
      ref: ref(),
    });

    if (typeof navigator.sendBeacon === "function") {
      const parcel = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon(WHERE, parcel)) return;
    }

    void fetch(WHERE, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
      keepalive: true,
      cache: "no-store",
    }).catch(() => {});
  } catch {
    /* Nothing a visitor does may fail because of this. */
  }
}

/**
 * One typed word sent once. The line under the word says a word is unknown,
 * and then Enter on that same word says so again: both mean one word that
 * settled, so only the first is sent. A key lands, and the word can settle
 * again — including the same word typed a second time.
 */
export type Settling = {
  /** A key landed: whatever settles after this is a new word. */
  readonly again: () => void;
  /** This word is settled. Only the first call after a key is sent. */
  readonly settled: (word: string, found: boolean) => void;
};

export function settling(): Settling {
  let gone = false;
  return {
    again() {
      gone = false;
    },
    settled(word, found) {
      if (gone) return;
      gone = true;
      const said = word.trim();
      if (said) track({ type: "typed", label: said, found });
    },
  };
}

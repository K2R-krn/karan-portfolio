import { createHmac } from "node:crypto";
import { after } from "next/server";
import { isRobot, readAgent } from "@/lib/agent";
import { mine } from "@/lib/me";

/**
 * Records one thing a visitor did. POST only, and no answer ever has a body.
 * A request we accept gets 204 whether or not it was saved, so a database
 * problem never reaches a visitor; a request we do not gets 400, 403 or 413.
 * The save happens after the answer has gone out.
 *
 * src/lib/track.ts is what calls this.
 */

export const runtime = "nodejs";

/** The only things we record. */
const types = [
  "visit",
  "page",
  "click",
  "typed",
  "resume_open",
  "resume_download",
] as const;

type Kind = (typeof types)[number];

/** A body of more than this many bytes is refused unread. */
const maxBody = 2048;

/** The save gets this long before it is given up on. */
const saveTimeout = 5000;

/** Longest we keep of each piece of text. The table checks the same lengths. */
const maxPath = 300;
const maxLabel = 80;
const maxCity = 80;

/**
 * The EEA, the UK and Switzerland. Visitors from here, and visitors whose
 * country we do not know, get no ip and no visitor: the row says what
 * happened and nothing about who.
 */
const privateCountries = new Set([
  // European Union
  "AT", "BE", "BG", "CY", "CZ", "DE", "DK", "EE", "ES", "FI", "FR", "GR",
  "HR", "HU", "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PL", "PT", "RO",
  "SE", "SI", "SK",
  // The rest of the EEA
  "IS", "LI", "NO",
  // The United Kingdom and Switzerland
  "GB", "CH",
]);

/** What the browser may send. Everything else in the row is worked out here. */
type Sent = {
  readonly type: Kind;
  readonly path: string;
  readonly label: string | null;
  readonly found: boolean | null;
  readonly ref: string | null;
};

function isKind(value: unknown): value is Kind {
  return typeof value === "string" && (types as readonly string[]).includes(value);
}

/**
 * Shortens text without breaking a character in half. Slicing in the middle
 * of an emoji leaves half a pair, which is not valid JSON to send on, so the
 * half is dropped.
 */
function cut(text: string, most: number): string {
  if (text.length <= most) return text;
  const short = text.slice(0, most);
  const last = short.charCodeAt(most - 1);
  return last >= 0xd800 && last <= 0xdbff ? short.slice(0, -1) : short;
}

/** A string, or nothing. Anything else is a bad body. */
function optionalText(value: unknown): string | null | undefined {
  if (value === undefined || value === null) return null;
  return typeof value === "string" ? value : undefined;
}

/**
 * Reads the body. Returns null when it is not something we accept, which the
 * caller turns into 400.
 */
function read(body: unknown): Sent | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return null;
  }
  const sent = body as Record<string, unknown>;

  if (!isKind(sent.type)) return null;

  if (typeof sent.path !== "string" || !sent.path.startsWith("/")) return null;
  /* The query and the hash are a visitor's own business. */
  const path = cut(sent.path.split(/[?#]/)[0], maxPath);

  const label = optionalText(sent.label);
  if (label === undefined) return null;

  if (
    sent.found !== undefined &&
    sent.found !== null &&
    typeof sent.found !== "boolean"
  ) {
    return null;
  }

  const ref = optionalText(sent.ref);
  if (ref === undefined) return null;

  return {
    type: sent.type,
    path,
    label: label ? cut(label.trim(), maxLabel).trim() || null : null,
    /* Only a typed word can have found. The table checks this too. */
    found: sent.type === "typed" ? (sent.found ?? null) : null,
    /* A ref that is not a plain short slug is not worth keeping. */
    ref: ref && /^[a-z0-9-]{1,40}$/.test(ref) ? ref : null,
  };
}

/** Only a request from this site. A browser always sends Origin on a POST. */
function sameSite(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Percent-encoding in a header, undone without ever throwing. */
function decode(value: string | null): string | null {
  if (!value) return null;
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/**
 * The visitor's IP, as Vercel gives it. x-forwarded-for can be a list, and
 * the client is the first of them. Anything that is not the shape of an
 * address is dropped, because the column is an inet.
 */
function readIp(request: Request): string | null {
  const header =
    request.headers.get("x-vercel-forwarded-for") ??
    request.headers.get("x-forwarded-for") ??
    request.headers.get("x-real-ip");
  if (!header) return null;
  const first = header.split(",")[0].trim();
  if (!first || first.length > 45 || !/^[0-9a-f.:]+$/i.test(first)) return null;
  return first;
}

/** A name for one visitor that cannot be read back into an IP. */
function nameVisitor(ip: string, userAgent: string, secret: string): string {
  return createHmac("sha256", secret).update(`${ip}\n${userAgent}`).digest("hex");
}

/** Every answer this route gives: a status and nothing to read. */
function empty(status: number): Response {
  return new Response(null, { status });
}

export async function POST(request: Request): Promise<Response> {
  if (!sameSite(request)) return empty(403);

  const userAgent = request.headers.get("user-agent");
  /* Crawlers and link previews are not visits. Nothing is said about it. */
  if (isRobot(userAgent)) return empty(204);

  /* One of my own browsers, which /api/me has left out of the visits. */
  if (mine(request)) return empty(204);

  const length = Number(request.headers.get("content-length"));
  if (Number.isFinite(length) && length > maxBody) return empty(413);

  const text = await request.text();
  if (Buffer.byteLength(text, "utf8") > maxBody) return empty(413);

  let body: unknown;
  try {
    body = JSON.parse(text) as unknown;
  } catch {
    return empty(400);
  }

  const sent = read(body);
  if (!sent) return empty(400);

  /* Without the three variables there is nowhere to save to, so the visitor
     gets the same 204 and nothing else happens. */
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  const secret = process.env.VISITOR_SECRET;
  if (!url || !key || !secret) return empty(204);

  const country = request.headers.get("x-vercel-ip-country");
  const region = request.headers.get("x-vercel-ip-country-region");
  /* Non-ASCII city names arrive percent-encoded. */
  const city = decode(request.headers.get("x-vercel-ip-city"));
  const ip = readIp(request);

  /* One rule for the EEA, the UK, Switzerland and anywhere we cannot place:
     keep neither the address nor a name built from it. */
  const anonymous = !country || privateCountries.has(country.toUpperCase());
  const { device, browser } = readAgent(userAgent);

  const row = {
    p_type: sent.type,
    p_path: sent.path,
    p_label: sent.label,
    p_found: sent.found,
    p_ref: sent.ref,
    p_ip: anonymous ? null : ip,
    p_country: country ? country.toUpperCase().slice(0, 2) : null,
    p_region: region ? region.slice(0, 3) : null,
    p_city: city ? cut(city, maxCity) : null,
    p_device: device,
    p_browser: browser,
    p_visitor:
      anonymous || !ip ? null : nameVisitor(ip, userAgent ?? "", secret),
  };

  /* The answer has already gone out by the time this runs. */
  after(async () => {
    try {
      const answer = await fetch(
        `${url.replace(/\/+$/, "")}/rest/v1/rpc/record_event`,
        {
          method: "POST",
          headers: {
            /* A sb_secret_ key is not a JWT, so it goes on apikey alone and
               never on Authorization. It stands for service_role. */
            apikey: key,
            "content-type": "application/json",
            prefer: "return=minimal",
          },
          body: JSON.stringify(row),
          signal: AbortSignal.timeout(saveTimeout),
          cache: "no-store",
        },
      );
      if (!answer.ok) console.error(`track: save refused, ${answer.status}`);
    } catch (problem) {
      /* No key, no address and no body in the log. */
      const name = problem instanceof Error ? problem.name : "error";
      console.error(`track: save failed, ${name}`);
    }
  });

  return empty(204);
}

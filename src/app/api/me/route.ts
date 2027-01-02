import { ME } from "@/lib/me";

/**
 * Leaves one browser out of the visits, so that reading my own site is not
 * counted. GET only, and nothing links to it: I open it by hand, once in
 * each browser I use.
 *
 *   /api/me      stop counting this browser
 *   /api/me?off  count it again
 *
 * The cookie holds nothing but the fact that it is there. /api/track reads
 * it, answers 204 and saves nothing.
 */

export const runtime = "nodejs";
/* The answer depends on the address and on the cookie, so it is never one
   the build can work out in advance. */
export const dynamic = "force-dynamic";

/** 400 days, the longest a browser will keep a cookie. */
const DAYS = 400 * 24 * 60 * 60;

/** The plain words each answer says. */
const SAID = {
  on: "This browser is left out of the visits.",
  off: "This browser is counted again.",
} as const;

/** Whether this is my own machine, where there is no https. */
function home(host: string | null): boolean {
  if (!host) return false;
  const name = host.split(":")[0].toLowerCase();
  return name === "localhost" || name === "127.0.0.1" || name === "[::1]";
}

export function GET(request: Request): Response {
  const off = new URL(request.url).searchParams.has("off");

  /* Taking it away is the same cookie with no life left in it, and every
     other part of it written again: a browser only replaces a cookie whose
     name, path and domain all match. */
  const cookie = [
    `${ME}=1`,
    "Path=/",
    `Max-Age=${off ? 0 : DAYS}`,
    "HttpOnly",
    "SameSite=Lax",
    /* Over http on my own machine a Secure cookie would be thrown away. */
    ...(home(request.headers.get("host")) ? [] : ["Secure"]),
  ].join("; ");

  return new Response(`${off ? SAID.off : SAID.on}\n`, {
    status: 200,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "set-cookie": cookie,
      "cache-control": "no-store",
      "x-robots-tag": "noindex",
    },
  });
}

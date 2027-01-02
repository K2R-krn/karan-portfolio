/**
 * Reads a user agent and says only two things about it: the kind of machine
 * and the name of the browser. Nothing else is kept, and the user agent
 * itself is never stored or logged.
 */

/** The kind of machine a visitor is on. */
export type Device = "phone" | "tablet" | "computer";

export type Agent = {
  readonly device: Device;
  /** A short name such as Chrome or Safari, or null when it is not one we know. */
  readonly browser: string | null;
};

/**
 * Tablets first, because every Android tablet also says "android" and most
 * say nothing else about their size. An Android that calls itself mobile is
 * a phone; one that does not is a tablet.
 */
function readDevice(ua: string): Device {
  if (/ipad|tablet|kindle|silk|playbook|nexus (7|9|10)/.test(ua)) {
    return "tablet";
  }
  if (/android/.test(ua)) return /mobi/.test(ua) ? "phone" : "tablet";
  if (/iphone|ipod|mobi|blackberry|opera mini|windows phone/.test(ua)) {
    return "phone";
  }
  return "computer";
}

/**
 * The order matters. Every one of these also claims to be Chrome or Safari,
 * so the narrow names have to be tried first and Safari last.
 */
const browsers: readonly (readonly [RegExp, string])[] = [
  [/edg(?:e|a|ios)?\//, "Edge"],
  [/opr\/|opera|opios\//, "Opera"],
  [/samsungbrowser\//, "Samsung Internet"],
  [/ucbrowser\//, "UC Browser"],
  [/duckduckgo\//, "DuckDuckGo"],
  [/brave\//, "Brave"],
  [/vivaldi\//, "Vivaldi"],
  [/yabrowser\//, "Yandex"],
  [/firefox\/|fxios\//, "Firefox"],
  [/chrome\/|crios\/|chromium\//, "Chrome"],
  [/safari\//, "Safari"],
];

function readBrowser(ua: string): string | null {
  for (const [sign, name] of browsers) {
    if (sign.test(ua)) return name;
  }
  return null;
}

/** What we keep from a user agent. An empty one is a computer we cannot name. */
export function readAgent(userAgent: string | null): Agent {
  const ua = (userAgent ?? "").toLowerCase();
  if (!ua) return { device: "computer", browser: null };
  return { device: readDevice(ua), browser: readBrowser(ua) };
}

/**
 * Crawlers, link previews and command line tools. Their events are noise, so
 * they are dropped before anything is counted. A blank user agent is not a
 * browser either.
 *
 * Nothing here names Telegram or Discord: Telegram's own browser on Android
 * says Telegram-Android and is a real person reading the site. TelegramBot
 * and Discordbot are caught by bot.
 */
const robots =
  /bot|crawl|spider|slurp|archiver|scrape|curl|wget|python-requests|httpie|okhttp|axios|node-fetch|java\/|go-http|libwww|headless|phantomjs|lighthouse|pingdom|uptime|monitor|preview|embedly|facebookexternalhit|whatsapp|skypeuripreview|slackbot|twitterbot|linkedinbot|applebot|petalbot|semrush|ahrefs|mj12|dotbot|bingpreview/;

/** Whether this user agent is an obvious robot rather than a visitor. */
export function isRobot(userAgent: string | null): boolean {
  if (!userAgent) return true;
  return robots.test(userAgent.toLowerCase());
}

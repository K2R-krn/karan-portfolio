/**
 * The one cookie this site sets, and it is never set for a visitor: /api/me
 * sets it in my own browsers, and /api/track saves nothing while it is
 * there, so reading my own site is not a visit.
 *
 * Server only. Nothing in the browser reads or writes it.
 */

/** The cookie's name. Nothing is kept in its value. */
export const ME = "karan";

/** Whether this request comes from a browser I have left out of the visits. */
export function mine(request: Request): boolean {
  const jar = request.headers.get("cookie");
  if (!jar) return false;
  return jar
    .split(";")
    .some((part) => part.slice(0, part.indexOf("=")).trim() === ME);
}

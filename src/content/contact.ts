import type { ContactPage } from "./types";

/**
 * The contact page, at /contact. The address and the two links are not
 * here: they are the ones in home.ts, which this page shows again.
 */
export const contactPage: ContactPage = {
  name: "Contact",
  heading: "Write to me.",
  lead: "Internships, full-time roles, freelance work, or just to talk.",
  city: "Hyderabad",
  copy: { idle: "Copy email", done: "Copied" },
  description: "Email, GitHub and LinkedIn for Karansinh Rathod.",
};

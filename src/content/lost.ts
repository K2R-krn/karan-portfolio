import { hero } from "./home";
import { allProjects, projectsHeading } from "./projects";
import type { LostPage } from "./types";

/**
 * The page for a wrong address, shown for any address the site has no page
 * for. The three ways out are not written again here: Projects is the
 * heading and the address the projects list already has, and About me is
 * the link the home page's first screen already carries.
 */
export const lostPage: LostPage = {
  name: "Page not found",
  code: "404",
  heading: "There's no page here.",
  lead: "The link may be old, or have a typo.",
  ways: [
    { label: "Home", href: "/" },
    { label: projectsHeading, href: allProjects.href },
    hero.about,
  ],
  description: "No page at this address.",
};

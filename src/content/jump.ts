import type { JumpScreen, Link } from "./types";
import { lostList, lostPage } from "./lost";

/** The project pages, which the screen shows as a group of their own. */
const isProject = (way: Link) => way.href.startsWith("/projects/");

/**
 * The screen for jumping to any page, laid over whatever page a visitor is
 * on. It shows every page the site has, in two groups built from the list the
 * page for a wrong address already shows, and says that page's lines while
 * somebody types: here too the whole list is in sight, so there is nothing
 * to press Enter for.
 */
export const jumpScreen: JumpScreen = {
  name: "Menu",
  key: "/",
  press: { before: "Press ", key: "/", after: " for menu" },
  title: "Go to a page",
  close: "Close",
  how: {
    keys: "Type where you want to go, then press Enter.",
    touch: "Tap where you want to go.",
  },
  groups: [
    {
      id: "pages",
      label: "Pages",
      ways: lostList.filter((way) => !isProject(way)),
    },
    {
      id: "projects",
      label: "Projects",
      ways: lostList.filter(isProject),
    },
  ],
  replies: lostPage.replies,
};

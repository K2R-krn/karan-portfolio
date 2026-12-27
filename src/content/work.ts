import type { Job, Line, WorkPage } from "./types";

/** For the browser tab and for search results. */
export const workDescription =
  "Where Karansinh Rathod has worked: NextWave AI, 0to16 and Gott Data.";

/** Newest first. This is the order the page shows them in. */
const jobs: readonly Job[] = [
  {
    name: "NextWave AI",
    role: "Software Engineer and Team Representative",
    dates: "May 2025 \u2013 April 2026",
    opening: "Backend, web and mobile, on products with real users.",
    parts: [
      {
        label: null,
        blocks: [
          {
            kind: "text",
            text: "I worked on both the backend and the frontend, for mobile and web, and more on the backend.",
          },
        ],
      },
      {
        label: "Mobile",
        blocks: [
          {
            kind: "text",
            text: "I worked on several apps for Android and iOS, each built from one Kotlin codebase. Among them:",
          },
          {
            kind: "list",
            items: [
              "An app that grades a comic book's condition from photos. I built the part that finds the page, straightens it and crops it.",
              "A spelling game for children. I built the parents' side, which shows each child's real progress.",
              "An app for doctors who visit patients at home. I built the map, live location and the route to the patient.",
              "A mood tracker with live 3D animations. I got the Unity engine running inside it, on both platforms.",
            ],
          },
        ],
      },
      {
        label: "Web",
        blocks: [
          {
            kind: "text",
            text: "I also worked on several web products. One was the internal tool the company used to plan and track its work. Another was a module with more than 1,000 users, where caching and better queries made the API 30\u201340% faster.",
          },
        ],
      },
      {
        label: "Team",
        blocks: [
          {
            kind: "text",
            text: "I represented the engineers to the Director. I also spoke with clients directly, and worked with design, product and development to get them what they needed.",
          },
        ],
      },
      {
        label: "A hard one: the edge that wasn't there",
        blocks: [
          {
            kind: "text",
            text: "In photos taken at a steep angle, the far edge of the page was too faint to detect. One brightness limit for the whole photo couldn't work, so I gave each part of the photo its own. If an edge was still missing, the app worked it out from the lines around it.",
          },
        ],
      },
      {
        label: "Another: the frozen animation",
        blocks: [
          {
            kind: "text",
            text: "On Android, the 3D animation froze when you left the screen and came back, until you rotated the phone. That was the clue: rotating makes Android rebuild the drawing surface. I made the app pause and resume the engine properly, and the freeze went away.",
          },
        ],
      },
      {
        label: "Tools",
        blocks: [
          {
            kind: "note",
            text: "Kotlin Multiplatform, Node.js, Express, PostgreSQL, React, OpenCV, Unity, Stripe, AWS, Docker",
          },
        ],
      },
    ],
  },
  {
    name: "0to16",
    role: "Software and Product Intern",
    dates: "November 2024 \u2013 January 2025",
    opening: "Led the first version of a child development app.",
    parts: [
      {
        label: null,
        blocks: [
          {
            kind: "text",
            text: "It brought health, learning, play, nutrition and advice from specialists into one place. I led three developers, built features in React and Node.js, and helped decide what came first.",
          },
        ],
      },
    ],
  },
  {
    name: "Gott Data",
    role: "Software Engineer Intern",
    dates: "July \u2013 August 2024. Remote, for a company in Reykjav\u00edk",
    opening: "Decided who gets to see which chart.",
    parts: [
      {
        label: null,
        blocks: [
          {
            kind: "text",
            text: "The product brought dashboards from Power BI, Tableau, Looker Studio and Qlik Sense into one place. I built the sign-in and the access control, so administrators could manage permissions for more than 50 users. It helped the company save 28% in operational costs.",
          },
        ],
      },
    ],
  },
];

/** The one small line under the three jobs. */
const closing: Line = {
  text: "Also in 2025, I published BERTBoost, research on predicting ICU readmissions.",
  link: {
    label: "Read it at Springer",
    href: "https://link.springer.com/chapter/10.1007/978-3-032-07373-0_12",
  },
};

export const work: WorkPage = {
  heading: "Work",
  description: workDescription,
  jobs,
  closing,
};

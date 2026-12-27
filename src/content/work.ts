import type { Drawings, WorkPage, WorkPart } from "./types";

/** For the browser tab and for search results. */
const workDescription =
  "Where Karansinh Rathod has worked: NextWave AI, 0to16 and Gott Data.";

/**
 * The page, one screen at a time. Each step names the drawing that belongs
 * beside it; the stage picks the drawing by that name.
 */
const parts: readonly WorkPart[] = [
  {
    scene: "caret",
    place: "first",
    caret: true,
    blocks: [{ kind: "heading", text: "Work" }],
  },

  /* ---- NextWave AI ---- */
  /* The name, the role and the dates stay at the top of the window while
     every step but the last one passes under them. */
  {
    head: [
      { kind: "name", text: "NextWave AI" },
      {
        kind: "role",
        lines: [
          "Software Engineer and Team Representative",
          "May 2025 \u2013 April 2026",
        ],
      },
    ],
    steps: [
      {
        scene: "stack",
        place: null,
        caret: false,
        blocks: [
          {
            kind: "say",
            text: "Backend, web and mobile, on products with real users.",
            link: null,
          },
          {
            kind: "text",
            text: "I worked on both the backend and the frontend, for mobile and web, and more on the backend.",
          },
        ],
      },
      {
        scene: "scanner",
        place: null,
        caret: false,
        blocks: [
          { kind: "label", text: "Mobile" },
          {
            kind: "text",
            text: "I worked on several apps for Android and iOS, each built from one Kotlin codebase. Among them:",
          },
          {
            kind: "say",
            text: "An app that grades a comic book\u2019s condition from photos.",
            link: null,
          },
          {
            kind: "text",
            text: "I built the part that finds the page, straightens it and crops it.",
          },
        ],
      },
      {
        scene: "spelling",
        place: null,
        caret: false,
        blocks: [
          { kind: "say", text: "A spelling game for children.", link: null },
          {
            kind: "text",
            text: "I built the parents\u2019 side, which shows each child\u2019s real progress.",
          },
        ],
      },
      {
        scene: "route",
        place: null,
        caret: false,
        blocks: [
          {
            kind: "say",
            text: "An app for doctors who visit patients at home.",
            link: null,
          },
          {
            kind: "text",
            text: "I built the map, live location and the route to the patient.",
          },
        ],
      },
      {
        scene: "mood",
        place: null,
        caret: false,
        blocks: [
          {
            kind: "say",
            text: "A mood tracker with live 3D animations.",
            link: null,
          },
          {
            kind: "text",
            text: "I got the Unity engine running inside it, on both platforms.",
          },
        ],
      },
      {
        scene: "board",
        place: null,
        caret: false,
        blocks: [
          { kind: "label", text: "Web" },
          {
            kind: "say",
            text: "I also worked on several web products.",
            link: null,
          },
          {
            kind: "text",
            text: "One was the internal tool the company used to plan and track its work.",
          },
        ],
      },
      {
        scene: "faster",
        place: null,
        caret: false,
        blocks: [
          {
            kind: "say",
            text: "Another was a module with more than 1,000 users.",
            link: null,
          },
          {
            kind: "text",
            text: "Caching and better queries made the API 30\u201340% faster.",
          },
        ],
      },
      {
        scene: "between",
        place: null,
        caret: false,
        blocks: [
          { kind: "label", text: "Team" },
          {
            kind: "say",
            text: "I represented the engineers to the Director.",
            link: null,
          },
          {
            kind: "text",
            text: "I also spoke with clients directly, and worked with design, product and development to get them what they needed.",
          },
        ],
      },
      {
        scene: "edge",
        place: null,
        caret: false,
        blocks: [
          { kind: "label", text: "A hard one" },
          { kind: "say", text: "The edge that wasn\u2019t there", link: null },
          {
            kind: "text",
            text: "In photos taken at a steep angle, the far edge of the page was too faint to detect. One brightness limit for the whole photo couldn\u2019t work, so I gave each part of the photo its own.",
          },
          {
            kind: "text",
            text: "If an edge was still missing, the app worked it out from the lines around it.",
          },
        ],
      },
    ],
  },

  {
    scene: "frozen",
    place: null,
    caret: false,
    blocks: [
      { kind: "label", text: "Another" },
      { kind: "say", text: "The frozen animation", link: null },
      {
        kind: "text",
        text: "On Android, the 3D animation froze when you left the screen and came back, until you rotated the phone. That was the clue: rotating makes Android rebuild the drawing surface.",
      },
      {
        kind: "text",
        text: "I made the app pause and resume the engine properly, and the freeze went away.",
      },
      {
        kind: "role",
        lines: [
          "Kotlin Multiplatform, Node.js, Express, PostgreSQL, React, OpenCV, Unity, Stripe, AWS, Docker",
        ],
      },
    ],
  },

  /* ---- 0to16 ---- */
  {
    scene: "parts",
    place: null,
    caret: false,
    blocks: [
      { kind: "name", text: "0to16" },
      {
        kind: "role",
        lines: [
          "Software and Product Intern",
          "November 2024 \u2013 January 2025",
        ],
      },
      {
        kind: "say",
        text: "Led the first version of a child development app.",
        link: null,
      },
      {
        kind: "text",
        text: "It brought health, learning, play, nutrition and advice from specialists into one place. I led three developers, built features in React and Node.js, and helped decide what came first.",
      },
    ],
  },

  /* ---- Gott Data ---- */
  {
    scene: "charts",
    place: null,
    caret: false,
    blocks: [
      { kind: "name", text: "Gott Data" },
      {
        kind: "role",
        lines: [
          "Software Engineer Intern",
          "July \u2013 August 2024. Remote, for a company in Reykjav\u00edk",
        ],
      },
      {
        kind: "say",
        text: "Decided who gets to see which chart.",
        link: null,
      },
      {
        kind: "text",
        text: "The product brought dashboards from Power BI, Tableau, Looker Studio and Qlik Sense into one place. I built the sign-in and the access control, so administrators could manage permissions for more than 50 users. It helped the company save 28% in operational costs.",
      },
    ],
  },

  /* ---- The cursor comes back ---- */
  {
    scene: "caret",
    place: "last",
    caret: true,
    blocks: [
      {
        kind: "say",
        text: "Also in 2025, I published BERTBoost, research on predicting ICU readmissions.",
        link: {
          label: "Read it at Springer",
          href: "https://link.springer.com/chapter/10.1007/978-3-032-07373-0_12",
        },
      },
    ],
  },
];

/** Every word inside a drawing. The drawings themselves hold none. */
const drawings: Drawings = {
  stack: { labels: ["Mobile", "Web", "Backend"] },
  scanner: { caption: "Illustration" },
  spelling: { word: "spell", caption: "Sample progress" },
  route: { caption: "Illustration" },
  mood: { caption: "Illustration" },
  board: { columns: ["To do", "Doing", "Done"], caption: "Illustration" },
  faster: {
    figure: "30\u201340%",
    before: "Before",
    after: "After",
    caption: "Response time. The bar is drawn 35% shorter",
  },
  between: {
    left: ["Engineers", "Design", "Product"],
    right: ["Director", "Clients", "Development"],
  },
  edge: {
    missing: "Three edges found, one missing",
    worked: "The far edge, worked out",
    straight: "Straightened and cropped",
  },
  frozen: { stuck: "Frozen", running: "Rotated. It runs again" },
  parts: {
    names: ["Health", "Learning", "Play", "Nutrition", "Specialists"],
    caption: "Illustration",
  },
  charts: {
    roles: ["Admin", "Sales", "Finance"],
    caption: "Sample roles. Move across to switch",
    captionNarrow: "Sample roles",
  },
};

export const work: WorkPage = {
  heading: "Work",
  description: workDescription,
  parts,
  drawings,
};

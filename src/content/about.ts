import { contact } from "./home";
import type {
  AboutDrawings,
  AboutPage,
  AboutScene,
  StagePart,
} from "./types";

/** For the browser tab and for search results. */
const aboutDescription =
  "About Karansinh Rathod: computers since school, a year of building products, and an M.Tech at NIT Warangal.";

/**
 * The page, one screen at a time. Each step names the drawing that belongs
 * beside it; the stage picks the drawing by that name.
 *
 * The first four steps share one picture: the photo, and the three ways the
 * cursor takes it apart as it crosses.
 */
const parts: readonly StagePart<AboutScene>[] = [
  {
    scene: "photo",
    place: "first",
    caret: true,
    blocks: [
      {
        kind: "photo",
        src: "/about/karan.jpg",
        phone: "/about/karan-phone.jpg",
        alt: "Karan, looking out of a window",
        width: 2200,
        height: 2000,
      },
      { kind: "heading", text: "About" },
    ],
  },

  {
    scene: "pixels",
    place: null,
    caret: false,
    blocks: [
      {
        kind: "say",
        text: "I like knowing how things work underneath.",
        link: null,
      },
      {
        kind: "text",
        text: "I\u2019ve liked computers since school. During my B.Tech I got into development, then system design: how software fits together, and what happens when it has to scale.",
      },
    ],
  },

  {
    scene: "numbers",
    place: null,
    caret: false,
    blocks: [
      {
        kind: "say",
        text: "Then I worked for a year, building products people use.",
        link: null,
      },
      {
        kind: "text",
        text: "I wanted to know what was going on below my own code, so I went back to study.",
      },
    ],
  },

  {
    scene: "bits",
    place: null,
    caret: false,
    blocks: [
      {
        kind: "say",
        text: "In my first M.Tech semester I learned how kernels and operating systems work.",
        link: null,
      },
      {
        kind: "text",
        text: "I also studied advanced algorithms, machine learning, data science and cloud computing.",
      },
    ],
  },

  {
    scene: "years",
    place: null,
    caret: false,
    blocks: [
      { kind: "label", text: "Education" },
      { kind: "say", text: "M.Tech, Computer Science", link: null },
      { kind: "text", text: "NIT Warangal, 2026 to 2028 (expected)" },
      { kind: "say", text: "B.Tech, Computer Engineering", link: null },
      { kind: "text", text: "Delhi Technological University, 2021 to 2025" },
    ],
  },

  {
    scene: "crowd",
    place: null,
    caret: false,
    blocks: [
      { kind: "label", text: "Also" },
      {
        kind: "say",
        text: "Co-Head, Corporate and Logistics, at DTU\u2019s E-Cell.",
        link: null,
      },
      {
        kind: "text",
        text: "I led a team of 25\u201330 for E-Summit. We handled logistics, stage design and security for 8,000 to 10,000 people.",
      },
      {
        kind: "text",
        text: "I also looked after our sponsors, and brought in MDs and tech leads from FAANG companies to judge the hackathon.",
      },
    ],
  },

  {
    scene: "ridge",
    place: null,
    caret: false,
    blocks: [
      { kind: "label", text: "Outside work" },
      { kind: "say", text: "Bike trips in the mountains.", link: null },
    ],
  },

  /* ---- The cursor comes back ---- */
  {
    scene: "end",
    place: "last",
    caret: true,
    blocks: [
      { kind: "label", text: "Now" },
      {
        kind: "say",
        text: "Hyderabad. Open to internships and full-time roles in systems, backend or mobile.",
        link: { label: "Email me", href: `mailto:${contact.email}` },
      },
    ],
  },
];

/** Every word and number inside a drawing. The drawings hold none. */
const drawings: AboutDrawings = {
  layers: {
    pixels: "The same photo, in pixels",
    numbers: "Each pixel is a number",
    bits: "Each number is eight bits",
  },
  years: {
    first: 2021,
    span: 8,
    /* In the order they are drawn, from the top: the bar the cursor
       becomes is the last one. */
    bars: [
      {
        label: "B.Tech",
        from: { year: 2021, month: 10 },
        to: { year: 2025, month: 5 },
        after: false,
      },
      {
        label: "Work",
        from: { year: 2025, month: 5 },
        to: { year: 2026, month: 4 },
        after: true,
      },
      {
        label: "M.Tech",
        from: { year: 2026, month: 8 },
        to: { year: 2028, month: 5 },
        after: false,
      },
    ],
  },
  crowd: { many: 8000, caption: "8,000 dots, one per person" },
  ridge: { caption: "Illustration" },
};

export const about: AboutPage = {
  heading: "About",
  description: aboutDescription,
  parts,
  drawings,
};

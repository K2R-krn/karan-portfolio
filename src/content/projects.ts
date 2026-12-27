import { menu } from "./home";
import type { Link, ProjectPage, View } from "./types";

/** The same menu, read from another page: every link goes back home. */
export const menuAway: readonly Link[] = menu.map((item) => ({
  label: item.label,
  href: item.href === "#top" ? "/" : `/${item.href}`,
}));

/** The switch at the top of a project page. Simple comes first. */
export const views: readonly { readonly id: View; readonly label: string }[] = [
  { id: "simple", label: "Simple" },
  { id: "in-depth", label: "In depth" },
];

/** Anything but "in-depth" is Simple, so a stale address still opens. */
export function readView(value: string | string[] | undefined): View {
  return value === "in-depth" ? "in-depth" : "simple";
}

/** Simple has the plain address; In depth adds the one search word. */
export function viewHref(slug: string, view: View): string {
  return view === "in-depth"
    ? `/projects/${slug}?view=in-depth`
    : `/projects/${slug}`;
}

const shots = "/projects/benchwarden";

export const projectPages: readonly ProjectPage[] = [
  {
    slug: "benchwarden",
    oneLine:
      "Finds the commit that made your C++ code slower, and suggests why.",
    tools: "C++, Callgrind, TypeScript, Next.js, PostgreSQL, LLM agents",
    source: { label: "Source", href: "https://github.com/K2R-krn/benchwarden" },
    description:
      "Finds the commit that made your C++ code slower, and suggests why. A benchmarking tool by Karansinh Rathod.",
    simple: [
      {
        heading: null,
        blocks: [
          {
            kind: "text",
            text: "When programmers change code, it can get slower without anyone noticing, because it still works. Benchwarden measures every change, finds the one that caused the slowdown, and suggests a reason in plain words.",
          },
          {
            kind: "text",
            text: "I built it after EdgeRT, my neural network engine, where one small edit can quietly slow everything down.",
          },
          {
            kind: "text",
            text: "In tests, it caught 13 of 15 slowdowns I planted.",
          },
          {
            kind: "picture",
            picture: {
              src: `${shots}/caught-slowdown.png`,
              width: 1172,
              height: 868,
              alt: "A Benchwarden page for one EdgeRT benchmark. The heading reads plus 245.07 percent data_writes, with the count going from 28,694 to 99,014 between two commits. Below it the agent's hypothesis names the commit that staged each packed panel in a local buffer, and quotes six lines of src/kernels/gemm.cpp as its evidence.",
              caption:
                "Benchwarden caught an extra memory copy inside EdgeRT. Data writes rose from 28,694 to 99,014, and the AI agent pointed to the exact lines. I planted this slowdown to test the tool.",
            },
          },
        ],
      },
    ],
    inDepth: [
      {
        heading: "Why I built it",
        blocks: [
          {
            kind: "text",
            text: "In EdgeRT, a tiny change can slow a hot loop. Timing is too noisy to catch a 3% slowdown reliably, so I built a tool around instruction counts, which are repeatable.",
          },
        ],
      },
      {
        heading: "How it works",
        blocks: [
          {
            kind: "steps",
            steps: [
              "Measure: Callgrind counts and wall time, in a pinned ARM64 container",
              "Detect: exact limits for repeatable counts, statistics for noisy ones",
              "Confirm: suspicious timings are measured again before they can fail a check",
              "Bisect: binary search finds the commit responsible",
              "Explain: an AI agent reads the diff, source, metrics and disassembly",
              "Report: a GitHub check and comment, plus a dashboard",
            ],
          },
        ],
      },
      {
        heading: "One slowdown, start to finish",
        blocks: [
          {
            kind: "text",
            text: "I added a `memcpy` of each packed panel inside EdgeRT's int8 matrix multiply. Instructions rose 13.2% and data writes rose 245%. Benchwarden found the commit in 3 steps from 7 candidates, and the agent blamed the extra copy, correctly.",
          },
          {
            kind: "picture",
            picture: {
              src: `${shots}/detection-chart.png`,
              width: 1036,
              height: 769,
              alt: "A line chart of data_writes over 31 commits of one int8 benchmark. The line runs flat, then steps up three times, with a marked commit at each step. A table below lists the three flagged commits, up 245.07, 46.99 and 15.98 percent, all confirmed.",
              caption:
                "Data writes for one int8 benchmark across 31 commits. The three flagged commits made it worse by 245%, 47% and 16%. I planted all three.",
            },
          },
        ],
      },
      {
        heading: "The hardest part was choosing what to count",
        blocks: [
          {
            kind: "text",
            text: "Counting the whole process gave different totals for identical runs, because the harness prints timings. Counting only my own functions hid `malloc`: one real slowdown showed as 1.8%, under my 3% limit. Counting everything inside the benchmark body showed 95.9%.",
          },
        ],
      },
      {
        heading: "Wall time lies",
        blocks: [
          {
            kind: "text",
            text: "One four-thread benchmark looked 4.9% slower. A second measurement didn't reproduce it, so the check passed.",
          },
          {
            kind: "picture",
            picture: {
              src: `${shots}/pr-comment.png`,
              width: 637,
              height: 771,
              alt: "A GitHub pull request comment from Benchwarden, headed confirmed performance regression. One table lists four confirmed regressions on the same benchmark, from 3.2 to 5.8 percent. A second table lists two wall-time results, up 3.5 and 3.4 percent, awaiting a confirmation run.",
              caption:
                "A test pull request with a planted slowdown. Four counts got worse, so the check failed. The two timing results had to be measured again before they could count. After I pushed a fix, the check passed.",
            },
          },
        ],
      },
      {
        heading: "Results",
        blocks: [
          {
            kind: "table",
            table: {
              head: ["Test", "Result"],
              rows: [
                ["Planted slowdowns caught", "13 of 15"],
                [
                  "False alarms on harmless changes",
                  "0 of 15 after re-measuring, 3 of 15 before",
                ],
                ["Culprit commits found", "11 of 11"],
                ["Explanations judged correct", "7 of 13"],
                ["Cost per explanation", "2.3 cents at list price"],
              ],
            },
          },
          {
            kind: "note",
            text: "The two misses were 2.87% and 2.83% slower, under the 3% limit. Two of the 13 caught had no fair range to search, so 11 were tested, using stored measurements. An LLM graded the explanations, not a person.",
          },
        ],
      },
      {
        heading: "What the agent can't promise",
        blocks: [
          {
            kind: "text",
            text: "A validator checks that every quoted line, metric and instruction is real. A failed answer gets one retry, then is marked unverified. This proves the evidence exists, not that the reasoning is right.",
          },
        ],
      },
      {
        heading: "Limits and next",
        blocks: [
          {
            kind: "text",
            text: "Everything ran on one machine, and multi-threaded code is checked by timing only. Next: catch slow drift, show which function got slower, and repeat the results on a second machine.",
          },
        ],
      },
    ],
  },
];

/** Undefined for any address that is not a project page. */
export function projectPage(slug: string): ProjectPage | undefined {
  return projectPages.find((page) => page.slug === slug);
}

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
  {
    slug: "edgert",
    oneLine:
      "Runs neural networks on ARM processors. With ten threads, faster than ONNX Runtime.",
    tools: "C++20, ARM NEON, int8 quantization, ONNX, CMake, Python",
    source: { label: "Source", href: "https://github.com/K2R-krn/EdgeRT" },
    description:
      "Runs neural networks on ARM processors. With ten threads, faster than ONNX Runtime. A neural network engine in C++ by Karansinh Rathod.",
    simple: [
      {
        heading: null,
        blocks: [
          {
            kind: "text",
            text: "Your phone can recognise what's in a photo without the internet. That takes millions of small calculations, and an engine that does them quickly.",
          },
          {
            kind: "text",
            text: "EdgeRT is an engine like that, which I wrote from scratch in C++. On my Mac, with ten threads and compact 8-bit numbers, it ran a standard image network 1.42 times faster than ONNX Runtime, a widely used engine, at full precision. The 8-bit version also shrinks the model from 14.2 to 3.9 MB.",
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
            text: "I had trained models in Python, including a published one, BERTBoost, but had never seen what happens below PyTorch. I built EdgeRT to learn how a model actually runs on an ARM processor.",
          },
        ],
      },
      {
        heading: "How it works",
        blocks: [
          {
            kind: "steps",
            steps: [
              "Convert: a Python tool turns an ONNX model into my own format",
              "Load: the file is memory-mapped, so weights are used in place",
              "Optimise: 152 nodes become 65",
              "Quantize: weights and activations go from 32-bit floats to 8-bit integers",
              "Plan: every intermediate result gets a place in one block of memory",
              "Run: hand-written ARM NEON kernels on a thread pool",
            ],
          },
        ],
      },
      {
        heading: "Making matrix multiply 30 times faster",
        blocks: [
          {
            kind: "text",
            text: "On 256\u00d7256 matrices, a plain triple loop reached 3.4 GFLOP/s. I packed the data so the processor reads it in order, kept an 8\u00d78 tile of results in registers, and wrote the inner loop in NEON. That reached 101 GFLOP/s on one thread and 286 on four, about 85 times the start. The int8 version reaches 254 GOP/s on one thread.",
          },
        ],
      },
      {
        heading: "Using as little memory as possible",
        blocks: [
          {
            kind: "text",
            text: "Giving every intermediate result its own buffer takes 26.9 MiB. My planner reuses space once a result is no longer needed, and gets it to 5.7 MiB. That is the minimum possible when the steps run in this order.",
          },
        ],
      },
      {
        heading: "The hardest part: hidden allocations",
        blocks: [
          {
            kind: "text",
            text: "Each run was quietly making 37 heap allocations, from `std::function` and small vectors created on every call. I replaced them with a two-pointer task reference, fixed-size tables and per-thread buffers. After a warm-up run it now makes 3, all for the returned result, and a test fails if that grows.",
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
                ["Speed against ONNX Runtime, ten threads", "1.42\u00d7"],
                ["Best time per image, four threads", "5.26 ms"],
                ["Model size", "14.2 \u2192 3.9 MB"],
                ["Memory for intermediate results", "26.9 \u2192 5.7 MiB"],
                ["Digit accuracy, before and after int8", "96.2% \u2192 96.4%"],
                ["Automated tests", "50"],
              ],
            },
          },
          {
            kind: "note",
            text: "Speed, size and memory are for MobileNetV2 on an Apple M5. Speed compares EdgeRT in int8 with ONNX Runtime in fp32. Memory is for the fp32 version. Accuracy is from a smaller digit-reading network, on 450 images.",
          },
          {
            kind: "chart",
            chart: {
              title: "Time per image, in milliseconds. Lower is better.",
              groups: [
                {
                  label: "1 thread",
                  bars: [
                    { engine: "ONNX Runtime, fp32", value: "9.63", mine: false },
                    { engine: "EdgeRT, int8", value: "12.51", mine: true },
                  ],
                },
                {
                  label: "4 threads",
                  bars: [
                    { engine: "ONNX Runtime, fp32", value: "6.50", mine: false },
                    { engine: "EdgeRT, int8", value: "5.26", mine: true },
                  ],
                },
                {
                  label: "10 threads",
                  bars: [
                    { engine: "ONNX Runtime, fp32", value: "8.25", mine: false },
                    { engine: "EdgeRT, int8", value: "5.81", mine: true },
                  ],
                },
              ],
            },
          },
        ],
      },
      {
        heading: "Where it still loses",
        blocks: [
          {
            kind: "text",
            text: "On one thread, EdgeRT is about 1.3 times slower. One step, the depthwise convolution, takes 60% of the time and has no hand-written NEON yet.",
          },
        ],
      },
      {
        heading: "Next",
        blocks: [
          {
            kind: "text",
            text: "Write that step in NEON and beat ONNX Runtime on one thread too. After that, extend EdgeRT to run small language models.",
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

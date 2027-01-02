import { menu, projects } from "./home";
import type { BarItem, Colour, Link, ProjectPage, ProjectRow, View } from "./types";

/**
 * The same menu, read from another page. The links to a screen of the home
 * page carry it with them; Contact has a page of its own, so from here it
 * goes there instead of back to the home page's last screen.
 *
 * The name is the longest of them: on a narrow screen the bar shows the one
 * word a visitor types instead, so all five items still fit on one line.
 */
export const menuAway: readonly BarItem[] = menu.map((item) => ({
  label: item.label,
  short: item.short,
  href:
    item.href === "#top"
      ? "/"
      : item.href === "#hello"
        ? "/contact"
        : `/${item.href}`,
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

const benchwardenShots = "/projects/benchwarden";
const kestrelShots = "/projects/kestrel";

export const projectPages: readonly ProjectPage[] = [
  {
    slug: "benchwarden",
    oneLine:
      "Finds the commit that made your C++ code slower, and suggests why.",
    tools: "C++, Callgrind, TypeScript, Next.js, PostgreSQL, LLM agents",
    source: { label: "Source", href: "https://github.com/K2R-krn/benchwarden" },
    label: null,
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
              src: `${benchwardenShots}/caught-slowdown.png`,
              width: 1172,
              height: 868,
              alt: "A Benchwarden page for one EdgeRT benchmark. The heading reads plus 245.07 percent data_writes, with the count going from 28,694 to 99,014 between two commits. Below it the agent\u2019s hypothesis names the commit that staged each packed panel in a local buffer, and quotes six lines of src/kernels/gemm.cpp as its evidence.",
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
            text: "I added a `memcpy` of each packed panel inside EdgeRT\u2019s int8 matrix multiply. Instructions rose 13.2% and data writes rose 245%. Benchwarden found the commit in 3 steps from 7 candidates, and the agent blamed the extra copy, correctly.",
          },
          {
            kind: "picture",
            picture: {
              src: `${benchwardenShots}/detection-chart.png`,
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
            text: "One four-thread benchmark looked 4.9% slower. A second measurement didn\u2019t reproduce it, so the check passed.",
          },
          {
            kind: "picture",
            picture: {
              src: `${benchwardenShots}/pr-comment.png`,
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
        heading: "What the agent can\u2019t promise",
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
    label: null,
    description:
      "Runs neural networks on ARM processors. With ten threads, faster than ONNX Runtime. A neural network engine in C++ by Karansinh Rathod.",
    simple: [
      {
        heading: null,
        blocks: [
          {
            kind: "text",
            text: "Your phone can recognise what\u2019s in a photo without the internet. That takes millions of small calculations, and an engine that does them quickly.",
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
  {
    slug: "kestrel",
    oneLine:
      "Four cores, many programs. When one crashes, the rest keep running.",
    tools: "C, AArch64 assembly, QEMU, SMP, virtual memory",
    source: { label: "Source", href: "https://github.com/K2R-krn/kestrel" },
    label: null,
    description:
      "Four cores, many programs. When one crashes, the rest keep running. An operating system kernel for ARM64, written in C and assembly by Karansinh Rathod.",
    simple: [
      {
        heading: null,
        blocks: [
          {
            kind: "text",
            text: "A kernel is the part of an operating system that shares the computer between programs and keeps them from harming each other. Kestrel is one I wrote in C and assembly for ARM processors.",
          },
          {
            kind: "text",
            text: "If a program tries to touch memory it doesn\u2019t own, Kestrel stops that program and says why. Everything else keeps running.",
          },
          {
            kind: "text",
            text: "It runs four processor cores in an emulator, and has its own command line.",
          },
          {
            kind: "picture",
            picture: {
              src: `${kestrelShots}/crash-isolated.png`,
              width: 1298,
              height: 801,
              alt: "Terminal running Kestrel on four cores. The kernel kills a program called crash for reading address 0, and the process list after it still shows two spin programs running.",
              caption:
                "I made one program read address zero. Kestrel stopped it and gave the reason. The two programs in the background kept running, and the shell took the next command.",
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
            text: "I wanted to understand what happens underneath every program I write.",
          },
        ],
      },
      {
        heading: "How it works",
        blocks: [
          {
            kind: "steps",
            steps: [
              "Boot: the first core sets up memory protection, interrupts and a timer",
              "Wake: it starts the other three cores",
              "Load: the first program is read from an ELF file into its own address space",
              "Schedule: a 100 Hz timer on each core lets the kernel switch programs",
              "Serve: programs ask for help through 18 system calls",
              "Interact: a shell runs programs, including in the background",
            ],
          },
        ],
      },
      {
        heading: "One crash, start to finish",
        blocks: [
          {
            kind: "text",
            text: "A program reads address zero. The processor stops it and jumps into the kernel, which prints the reason and address, then ends that program. Its parent gets exit status \u22121 and frees its memory. The shell is ready for the next command.",
          },
        ],
      },
      {
        heading: "The hardest part: more than one core",
        blocks: [
          {
            kind: "text",
            text: "When a program exits, its parent on another core can free its page tables while the first core is still using them. Kestrel switches that core to the kernel\u2019s own table before releasing the lock, so this can\u2019t happen. New cores also turn on their MMU before touching any lock, because ARM only guarantees the atomic instructions locks need on normal, cacheable memory.",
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
                ["Tests passed", "13 of 13, on 1, 2 and 4 cores"],
                ["Illegal actions stopped", "9 of 9"],
                ["Memory leaked by the test suite", "0 KB"],
                ["Work done by four cores against one", "3.61\u00d7"],
                ["Kernel size", "About 2,600 lines"],
              ],
            },
          },
          {
            kind: "note",
            text: "Measured in QEMU, an emulator, on my Mac. Lines include headers and comments.",
          },
        ],
      },
      {
        heading: "What it builds on",
        blocks: [
          {
            kind: "text",
            text: "The process and sleep/wakeup design follows MIT\u2019s teaching kernel, xv6. The ARM64 parts, such as boot, memory, interrupts and starting cores, were written for Kestrel.",
          },
        ],
      },
      {
        heading: "Limits",
        blocks: [
          {
            kind: "text",
            text: "It has only run in QEMU. It has no disk, file system or network, and a fault inside the kernel itself stops everything. All cores share one list of programs, and the search favours older ones.",
          },
        ],
      },
      {
        heading: "Next",
        blocks: [
          {
            kind: "text",
            text: "Run EdgeRT on it, so a neural network runs with no Linux underneath. Then copy-on-write fork, a run queue for each core, and a Raspberry Pi port.",
          },
        ],
      },
    ],
  },
  {
    slug: "krushiseva",
    oneLine:
      "Every entry has two sides. If they don\u2019t match, nothing is saved.",
    tools: "Node.js, TypeScript, Prisma, PostgreSQL, Supabase",
    source: null,
    label: "In development",
    description:
      "Every entry has two sides. If they don\u2019t match, nothing is saved. Backend for business software, an ERP, by Karansinh Rathod.",
    simple: [
      {
        heading: null,
        blocks: [
          {
            kind: "text",
            text: "An agricultural supplies business with several branches keeps its accounts in TallyPrime. I\u2019m building a replacement, alone, that is easier for everyday shop staff.",
          },
          {
            kind: "text",
            text: "When a customer pays part in cash and owes the rest, staff enter it once. KrushiSeva updates the bill, stock and accounts together. If any part fails, nothing is saved.",
          },
          {
            kind: "text",
            text: "The part that runs behind the screens is built. The screens come next.",
          },
          {
            kind: "sides",
            sides: {
              left: {
                head: "Debit",
                lines: [
                  { label: "Cash", amount: "500" },
                  { label: "Customer owes", amount: "550" },
                ],
                total: { label: "Total", amount: "1,050" },
              },
              right: {
                head: "Credit",
                lines: [
                  { label: "Sales", amount: "1,000" },
                  { label: "CGST", amount: "25" },
                  { label: "SGST", amount: "25" },
                ],
                total: { label: "Total", amount: "1,050" },
              },
              caption:
                "A sale of \u20b91,000 plus 5% GST, part paid in cash. Sample figures.",
            },
          },
        ],
      },
    ],
    inDepth: [
      {
        heading: "Why I\u2019m building it",
        blocks: [
          {
            kind: "text",
            text: "I want shop staff to record a sale, and the software to do the bookkeeping.",
          },
        ],
      },
      {
        heading: "One sale, start to finish",
        blocks: [
          {
            kind: "text",
            text: "A customer buys goods for \u20b91,000 plus 5% GST, pays \u20b9500 and owes \u20b9550.",
          },
          {
            kind: "steps",
            steps: [
              "Check: the user\u2019s role, the branch, and that the day is still open",
              "Calculate: GST for each line, in whole paise",
              "Lock: the stock rows, always in the same order, to avoid deadlocks",
              "Number: the next invoice number for that branch and year",
              "Save: the bill, stock, ledger lines and audit record, in one transaction",
            ],
          },
          {
            kind: "text",
            text: "The ledger lines must add up to zero, or everything is rolled back.",
          },
        ],
      },
      {
        heading: "When a request arrives twice",
        blocks: [
          {
            kind: "text",
            text: "Each request carries a key, and its result is saved in the same transaction as the bill. If the request is retried after it succeeds, the saved answer comes back and nothing is recorded again.",
          },
        ],
      },
      {
        heading: "A hard part: locking a row that doesn\u2019t exist",
        blocks: [
          {
            kind: "text",
            text: "Each branch has a counter for invoice numbers, locked while a bill is saved. But on the first sale of a financial year there is no counter to lock, so two bills could clash. Now the counter is created first, then locked.",
          },
        ],
      },
      {
        heading: "Fixing a bill without erasing it",
        blocks: [
          {
            kind: "text",
            text: "Editing never changes old ledger or stock rows. It adds rows that reverse them, then adds the new ones.",
          },
        ],
      },
      {
        heading: "In numbers",
        blocks: [
          {
            kind: "table",
            table: {
              head: ["What", "Count"],
              rows: [
                ["Database tables", "24"],
                ["API endpoints", "49"],
                ["Automated tests written", "217"],
                ["User roles", "4"],
              ],
            },
          },
        ],
      },
      {
        heading: "Limits",
        blocks: [
          {
            kind: "text",
            text: "Nobody uses it yet. It has no web app, printed invoices, returns or stock transfers. Bills made on the same day in one branch are saved one at a time.",
          },
        ],
      },
      {
        heading: "Next",
        blocks: [
          {
            kind: "text",
            text: "Returns and purchase corrections, daily reports, the web app, and moving balances over from TallyPrime. Then it will run beside TallyPrime for about two weeks before the switch.",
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

/* ---- The projects list page, at /projects ---- */

/** The one quiet heading on the list. There is no intro text. */
export const projectsHeading = "Projects";

/** For the browser tab and for search results. */
export const projectsDescription =
  "The projects of Karansinh Rathod: Benchwarden, EdgeRT, Kestrel and KrushiSeva.";

/** The link that leads here from the bottom of every project page. */
export const allProjects: Link = { label: "All projects", href: "/projects" };

/**
 * EdgeRT says less on the list than on its own page, on purpose. Every other
 * project shows the one line already stored for its page.
 */
const listLines: Readonly<Record<string, string | undefined>> = {
  edgert: "Runs neural networks on ARM processors. Written from scratch.",
};

/**
 * The one extra sentence a row shows when it opens. Each is written here,
 * for the list; the project's own page says more.
 */
const listDetails: Readonly<Record<string, string | undefined>> = {
  benchwarden: "In tests, it caught 13 of 15 slowdowns I planted.",
  edgert:
    "One hand-written routine runs about 30 times faster than the plain version.",
  kestrel:
    "It stopped all 9 illegal actions in its tests, running in an emulator.",
  krushiseva:
    "Sales, purchases, payments and daily cash close work today. The web app comes next.",
};

/** The short tools list a row shows when it opens. */
const listTools: Readonly<Record<string, string | undefined>> = {
  benchwarden: "C++, Callgrind, TypeScript, Next.js",
  edgert: "C++20, ARM NEON, ONNX",
  kestrel: "C, AArch64 assembly, QEMU",
  krushiseva: "Node.js, TypeScript, PostgreSQL",
};

/**
 * The cue at the end of an open row. The row itself is the link, so this is
 * only something to look at: a screen reader never reaches it.
 */
export const readMore = "Read more";

/**
 * The very dark shade of each project's colour, behind its row on the list
 * while it is hovered, focused or pressed. These are the only place the
 * shades are written down; the four flat colours above are untouched.
 */
const rowShades: Readonly<Record<Colour, string>> = {
  orange: "#2e1006",
  blue: "#090d38",
  pink: "#33101f",
  green: "#1a2409",
};

/**
 * One row for each project that has a page, in the fixed order. Name, kind,
 * colour and label are the ones already stored, so the list can't drift.
 */
export const projectRows: readonly ProjectRow[] = projects.flatMap(
  (project) => {
    const page = projectPage(project.slug);
    if (!page) return [];
    return [
      {
        slug: project.slug,
        name: project.name,
        kind: project.kind,
        colour: project.colour,
        label: page.label,
        shade: rowShades[project.colour],
        line: listLines[project.slug] ?? page.oneLine,
        detail: listDetails[project.slug] ?? null,
        tools: listTools[project.slug] ?? null,
        source: page.source,
        href: `/projects/${project.slug}`,
      },
    ];
  },
);

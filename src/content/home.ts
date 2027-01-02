import type {
  BarItem,
  Before,
  Contact,
  Hero,
  Project,
} from "./types";

/** The full name, for the page title and the first menu link. */
export const fullName = "Karansinh Rathod";

export const hero: Hero = {
  word: "Karan",
  intro:
    "Software engineer. I build apps people use, and the systems that run underneath them.",
  status:
    "M.Tech in Computer Science, NIT Warangal. Open to internships and full-time roles.",
  about: { label: "About me", href: "/about" },
};

/**
 * The menu. The name is the longest item: where the full name no longer
 * fits on one line, the bar shows the one word a visitor types instead,
 * and keeps the full name for a screen reader.
 */
export const menu: readonly BarItem[] = [
  { label: fullName, href: "#top", short: hero.word },
  { label: "Work", href: "#work", short: null },
  { label: "Before", href: "#before", short: null },
  { label: "Contact", href: "#hello", short: null },
];

/** Order is fixed: Benchwarden, EdgeRT, Kestrel, KrushiSeva. */
export const projects: readonly Project[] = [
  {
    slug: "benchwarden",
    name: "Benchwarden",
    kind: "Full-stack developer tool with AI",
    colour: "orange",
    link: "https://github.com/K2R-krn/benchwarden",
    scene: {
      say: "Slow code passes review because it still works. This finds the commit that did it, and suggests why.",
      about: {
        text: "Benchmarks every commit in a pinned ARM64 container, searches back to the culprit, then an AI agent reads the evidence.",
        link: {
          label: "Source",
          href: "https://github.com/K2R-krn/benchwarden",
        },
      },
      page: { label: "Read more", href: "/projects/benchwarden" },
      tools: "TypeScript, Python, Next.js, PostgreSQL, Redis, Docker, Valgrind",
      result:
        "Caught 13 of 15 planted regressions, with no false alarms on 15 harmless patches.",
      note: "On 30 labelled test patches. Suspicious timings were measured again.",
      caption: {
        left: "Each bar is a commit. The tall one got slower.",
        right: "Illustration",
      },
      lanes: null,
      ledger: null,
    },
  },
  {
    slug: "edgert",
    name: "EdgeRT",
    kind: "Machine learning systems, in C++",
    colour: "blue",
    link: "https://github.com/K2R-krn/EdgeRT",
    scene: {
      say: "Runs neural networks on ARM processors, faster than ONNX Runtime.",
      about: {
        text: "An int8 inference engine written from scratch, down to the hand-tuned kernels.",
        link: { label: "Source", href: "https://github.com/K2R-krn/EdgeRT" },
      },
      page: { label: "Read more", href: "/projects/edgert" },
      tools: "C++20, ARM NEON, ONNX, CMake, Python",
      result:
        "5.26 ms per image on four threads. The model shrinks from 14.2 to 3.9 MB.",
      note: "The bars compare MobileNetV2 speed on ten threads, Apple M5: EdgeRT in int8, ONNX Runtime in fp32. On one thread it still loses by about 1.3\u00d7.",
      caption: null,
      lanes: { mine: "EdgeRT 1.42\u00d7", other: "ONNX Runtime 1\u00d7" },
      ledger: null,
    },
  },
  {
    slug: "kestrel",
    name: "Kestrel",
    kind: "Operating system kernel, for ARM64",
    colour: "pink",
    link: "https://github.com/K2R-krn/kestrel",
    scene: {
      say: "Four cores, many programs. When one crashes, the rest keep running.",
      about: {
        text: "Boots, protects memory, and has its own scheduler, system calls and shell.",
        link: { label: "Source", href: "https://github.com/K2R-krn/kestrel" },
      },
      page: { label: "Read more", href: "/projects/kestrel" },
      tools: "C, AArch64 assembly, QEMU",
      result:
        "13 of 13 tests pass on 1, 2 and 4 CPUs, in about 2,600 lines of kernel code.",
      note: null,
      caption: {
        left: "Each row is a core. Touch a program to crash it.",
        right: "Illustration",
      },
      lanes: null,
      ledger: null,
    },
  },
  {
    slug: "krushiseva",
    name: "KrushiSeva",
    kind: "Backend for business software, an ERP",
    colour: "green",
    link: null,
    scene: {
      say: "Every entry has two sides. If they don\u2019t match, nothing is saved.",
      about: {
        text: "Being built to replace TallyPrime for an agricultural supplies business with several branches. Designed and built alone.",
        link: null,
      },
      page: { label: "Read more", href: "/projects/krushiseva" },
      tools: "Node.js, TypeScript, Prisma, PostgreSQL, Supabase",
      result:
        "Sales, purchases, payments and daily cash close work today. The web app comes next.",
      note: "Four roles decide who can see and do what.",
      caption: {
        left: "A sale, part paid in cash.",
        right: "Sample figures",
      },
      lanes: null,
      ledger: {
        debit: { side: "Debit", detail: "Cash and customer", amount: "1,050" },
        credit: { side: "Credit", detail: "Sales and GST", amount: "1,050" },
      },
    },
  },
];

export const before: Before = {
  heading: ["Before the kernel,", "I shipped things people used."],
  roles: [
    {
      name: "NextWave AI",
      title: "Software Engineer and Team Representative, 2025\u201326",
      lead: "Backend, web and mobile work on products with real users, including several Android and iOS apps built in Kotlin.",
      note: {
        text: "Document scanning with OpenCV, payments with Stripe, Unity inside a native app.",
        link: null,
      },
    },
    {
      name: "BERTBoost",
      title: "Published research, 2025",
      lead: "Predicts which ICU patients will be readmitted by reading their discharge notes alongside their lab results.",
      note: {
        text: "ROC-AUC of 0.922 on MIMIC-III.",
        link: {
          label: "Read it at Springer",
          href: "https://link.springer.com/chapter/10.1007/978-3-032-07373-0_12",
        },
      },
    },
    {
      name: "0to16",
      title: "Software and Product Intern, 2024\u201325",
      lead: "Led three developers to the first version of a child development app, and helped decide what it should be.",
      note: { text: "React and Node.js.", link: null },
    },
    {
      name: "Gott Data",
      title: "Software Engineer Intern, 2024",
      lead: "Decided who gets to see which chart, for more than 50 users of a data product in Reykjav\u00edk.",
      note: {
        text: "Access control and secure embedding in Next.js and Firebase.",
        link: null,
      },
    },
  ],
  more: { label: "Read more", href: "/work" },
  moreName: "Read more about my work",
};

export const contact: Contact = {
  heading: ["Hiring for systems,", "backend or mobile?"],
  email: "krnsr.rthd@gmail.com",
  links: [
    { label: "GitHub", href: "https://github.com/K2R-krn" },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/karansinhrathod/",
    },
  ],
};

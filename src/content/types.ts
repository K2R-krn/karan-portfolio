/** Every word on the site lives in src/content. Its source is docs/CONTENT.md. */

/** The four flat project colours. Hex values live in CSS. */
export type Colour = "orange" | "blue" | "pink" | "green";

export type Link = {
  readonly label: string;
  readonly href: string;
};

/**
 * One item of the bar at the top of an inner page: a link, with the shorter
 * label a narrow screen shows in its place. A screen reader hears the long
 * one either way.
 */
export type BarItem = Link & {
  /** Null where the label is short enough already. */
  readonly short: string | null;
};

/** A sentence that ends in a link, as in "…on MIMIC-III. Read it at Springer". */
export type Line = {
  readonly text: string;
  readonly link: Link | null;
};

/** The two grey words under a project drawing. */
export type Caption = {
  readonly left: string;
  readonly right: string;
};

/** The labels drawn inside a project's illustration. */
export type Lanes = {
  readonly mine: string;
  readonly other: string;
};

export type LedgerSide = {
  readonly side: string;
  readonly detail: string;
  readonly amount: string;
};

export type Ledger = {
  readonly debit: LedgerSide;
  readonly credit: LedgerSide;
};

/** The words on a project's scene, behind the colour. */
export type Scene = {
  readonly say: string;
  readonly about: Line;
  /** This project's own page. Every scene links to one. */
  readonly page: Link;
  readonly tools: string;
  readonly result: string;
  readonly note: string | null;
  readonly caption: Caption | null;
  readonly lanes: Lanes | null;
  readonly ledger: Ledger | null;
};

export type Project = {
  readonly slug: string;
  readonly name: string;
  readonly kind: string;
  readonly colour: Colour;
  /** Null where there is no public repository. */
  readonly link: string | null;
  readonly scene: Scene;
};

export type Role = {
  readonly name: string;
  readonly title: string;
  readonly lead: string;
  readonly note: Line;
};

export type Contact = {
  readonly heading: readonly string[];
  readonly email: string;
  readonly links: readonly Link[];
};

/** The copy button's two labels: before a copy, and for a moment after one. */
export type Copy = {
  readonly idle: string;
  readonly done: string;
};

/**
 * Everything the contact page says. The email and the two links are the
 * ones already stored for the home page's last screen, so there is only
 * one of each on the site.
 */
export type ContactPage = {
  /** The short word for the browser tab, as on the other pages. */
  readonly name: string;
  readonly heading: string;
  /** The line under the heading. */
  readonly lead: string;
  /** The city, dim, under that. */
  readonly city: string;
  readonly copy: Copy;
  /** For the browser tab and for search results. */
  readonly description: string;
};

/**
 * The line that tells a visitor the big word can be typed over, with one
 * word of it set apart as the example. The example is not a link.
 */
export type Invite = {
  readonly before: string;
  readonly word: string;
  readonly after: string;
  /** The same line where there is a touch screen and no keyboard. */
  readonly touch: string;
};

/**
 * The one line that says how to use a screen: with a keyboard, or where
 * there is a touch screen and no mouse.
 */
export type Ask = {
  readonly keys: string;
  readonly touch: string;
};

/**
 * A line with one key set apart in it, as in "Press / for menu". The key is
 * the one orange word; the rest reads as the words beside it.
 */
export type KeyLine = {
  readonly before: string;
  readonly key: string;
  readonly after: string;
};

/**
 * Everything the page for a wrong address says. The big word is hidden from
 * a screen reader, which hears the heading and then the replies instead.
 * The row of pages under it is the list of words a visitor can type, so it
 * is not written again here.
 */
export type LostPage = {
  /** The short words for the browser tab, as on the other pages. */
  readonly name: string;
  /** The big word, in the size and weight of the home page's name. */
  readonly code: string;
  readonly heading: string;
  /** The dim line under the heading. */
  readonly lead: string;
  /** The line that says how to get anywhere from here. */
  readonly how: Invite;
  /** What that line says instead while a visitor is typing. */
  readonly replies: Replies;
  /** For the browser tab and for search results. */
  readonly description: string;
};

/** One labelled group of pages on the screen for jumping to a page. */
export type JumpGroup = {
  /** Ties the group's label to its own list, for a screen reader. */
  readonly id: string;
  readonly label: string;
  readonly ways: readonly Link[];
};

/**
 * Everything the screen for jumping to a page says. It is laid over whatever
 * page a visitor is on, so the pages it lists and the lines it says while
 * somebody types are the ones the page for a wrong address already has.
 */
export type JumpScreen = {
  /** The word in every bar, and on the home page's first screen. */
  readonly name: string;
  /** The key that opens it, shown dim after that word. */
  readonly key: string;
  /**
   * What the bar says instead where there is a keyboard and a mouse and the
   * bar has room for it. It is the same button, and does the same job.
   */
  readonly press: KeyLine;
  /** What a screen reader hears the screen called. */
  readonly title: string;
  /** The button at the top right. */
  readonly close: string;
  /** The line that says how to get anywhere from here. */
  readonly how: Ask;
  readonly groups: readonly JumpGroup[];
  /** What that line says instead while a visitor is typing. */
  readonly replies: Replies;
};

export type Before = {
  readonly heading: readonly string[];
  readonly roles: readonly Role[];
  /** The small link to the work page, under the heading. */
  readonly more: Link;
  /** What a screen reader hears in place of that link's short words. */
  readonly moreName: string;
};

export type Hero = {
  readonly word: string;
  readonly intro: string;
  readonly status: string;
  /** The small link to the about page, after the status line. */
  readonly about: Link;
};

/* ---- Words visitors can type over the name ---- */

/** What a row of the typing list does when it is opened. */
export type WordKind =
  /** Opens one of the site's pages. */
  | "page"
  /** The résumé words. There is no page for them yet. */
  | "resume"
  /** The list of words itself, which opens no page. */
  | "help";

/**
 * One row of the typing list: the words a visitor can type for it, the page
 * they open, and the name the line under the name uses for it.
 */
export type TypedWord = {
  /** The page's own name, as the line under the name says it. */
  readonly name: string;
  /** Where it opens. Null for the list of words. */
  readonly href: string | null;
  readonly kind: WordKind;
  /** Everything a visitor can type for it. The first is the plain word. */
  readonly words: readonly string[];
};

/**
 * The line under the name before anybody has typed, in two parts: the orange
 * invite, which shows only at rest, and the grey line that says what to type.
 */
export type RestLine = {
  readonly invite: string;
  readonly how: string;
};

/** Everything the line under the name can say. */
export type Replies = {
  /** While the name is the name. Only the home page says this one. */
  readonly rest: RestLine;
  /** While a visitor's word is up there and nothing matches it yet. */
  readonly typing: string;
  /** The word is one of a page's own, or the start of one. */
  readonly found: (name: string) => string;
  /** The word is a small typo of one of a page's own. */
  readonly guess: (name: string) => string;
  /** Any of the résumé words. */
  readonly resume: string;
  /** The start of a word for the list, or a typo of one. */
  readonly list: string;
  /** Nothing matches, and the visitor has stopped typing. */
  readonly unknown: string;
};

/* ---- The pages that are scrolled one step at a time ---- */

/**
 * The drawing that belongs to a step of the work page. The stage looks the
 * drawing up by this name, so the order of the steps can change without
 * moving a drawing.
 */
export type WorkScene =
  | "caret"
  | "stack"
  | "scanner"
  | "spelling"
  | "route"
  | "mood"
  | "board"
  | "faster"
  | "between"
  | "edge"
  | "frozen"
  | "parts"
  | "charts";

/** The same, for the research page. Each page has its own drawings. */
export type ResearchScene =
  | "caret"
  | "numbers"
  | "days"
  | "record"
  | "stays"
  | "squeeze"
  | "trees"
  | "found"
  | "measures"
  | "clues"
  | "hospital";

/** The same, for the about page. */
export type AboutScene =
  | "photo"
  | "pixels"
  | "numbers"
  | "bits"
  | "years"
  | "crowd"
  | "ridge"
  | "end";

/** One piece of a step. */
export type StageBlock =
  /** The one big word at the top of the page. */
  | { readonly kind: "heading"; readonly text: string }
  /** A job's name. */
  | { readonly kind: "name"; readonly text: string }
  /** The grey lines under a name, and the grey tools line. */
  | { readonly kind: "role"; readonly lines: readonly string[] }
  /** The small grey word over a big line. */
  | { readonly kind: "label"; readonly text: string }
  /** The one big line of a step. It may end in a link. */
  | {
      readonly kind: "say";
      readonly text: string;
      readonly link: Link | null;
      /**
       * What a screen reader hears in place of a link whose words are too
       * short to stand on their own, as "Read more" is. Left out where the
       * link's own words already say where it goes.
       */
      readonly linkName?: string;
    }
  | { readonly kind: "text"; readonly text: string }
  /**
   * The one real picture a scrolled page can carry. It is served in the
   * HTML, so it is there before and without the canvas; where the canvas
   * runs, it draws the same picture and this one steps aside.
   */
  | {
      readonly kind: "photo";
      readonly src: string;
      /** The same picture, smaller, for a phone. */
      readonly phone: string;
      /** What the picture shows, for anyone who cannot see it. */
      readonly alt: string;
      /** The wide file's own size in pixels. It is never shown larger. */
      readonly width: number;
      readonly height: number;
    };

/**
 * One screen: its words, and the drawing beside them. The scene names are
 * the page's own, so a step can only ask for a drawing that page has.
 */
export type StageStep<S extends string> = {
  readonly scene: S;
  /** The first and last steps are laid out on their own. */
  readonly place: "first" | "last" | null;
  /** True where the real text cursor sits at the end of the step's big line. */
  readonly caret: boolean;
  readonly blocks: readonly StageBlock[];
};

/**
 * A run of steps that share one heading. The heading is held at the top of
 * the window while they pass under it, and lets go at the end of the run.
 */
export type StageHold<S extends string> = {
  /** The name, the role and the dates: what stays at the top. */
  readonly head: readonly StageBlock[];
  /** The steps held under it, in order. */
  readonly steps: readonly StageStep<S>[];
};

/** The page in order: steps on their own, and runs held under one heading. */
export type StagePart<S extends string> = StageStep<S> | StageHold<S>;

/**
 * Every word inside a work drawing. The drawings hold no writing of their
 * own: their labels and captions are here, with the rest of the site's words.
 */
export type WorkDrawings = {
  readonly stack: { readonly labels: readonly string[] };
  readonly scanner: { readonly caption: string };
  readonly spelling: { readonly word: string; readonly caption: string };
  readonly route: { readonly caption: string };
  readonly mood: { readonly caption: string };
  readonly board: {
    readonly columns: readonly string[];
    readonly caption: string;
  };
  readonly faster: {
    readonly figure: string;
    readonly before: string;
    readonly after: string;
    readonly caption: string;
  };
  readonly between: {
    readonly left: readonly string[];
    readonly right: readonly string[];
  };
  /** The caption changes as the page is found, then straightened. */
  readonly edge: {
    readonly missing: string;
    readonly worked: string;
    readonly straight: string;
  };
  readonly frozen: { readonly stuck: string; readonly running: string };
  readonly parts: {
    readonly names: readonly string[];
    readonly caption: string;
  };
  readonly charts: {
    readonly roles: readonly string[];
    readonly caption: string;
    /** Where there is no mouse to move across the roles. */
    readonly captionNarrow: string;
  };
};

/** Everything the work page says. */
export type WorkPage = {
  /** The one big word, and the browser tab's title. */
  readonly heading: string;
  /** For the browser tab and for search results. */
  readonly description: string;
  readonly parts: readonly StagePart<WorkScene>[];
  readonly drawings: WorkDrawings;
};

/* ---- The research page ---- */

/** One row of the four measures: the same model, with and without the notes. */
export type Measure = {
  /** What the measure means, in plain words. */
  readonly line: string;
  /** Its usual name. */
  readonly name: string;
  /** Numbers alone, then numbers and notes. */
  readonly alone: number;
  readonly both: number;
  /**
   * How the two numbers are written: "percent" for 89.7%, "ratio" for 0.922.
   * A ratio is written exactly as it is given here.
   */
  readonly as: "percent" | "ratio";
};

/** Every word and number inside a research drawing. */
export type ResearchDrawings = {
  /** The phrases from a note, hidden among the numbers on the first screen. */
  readonly numbers: { readonly hidden: readonly string[] };
  /** The days a patient is counted for after leaving. */
  readonly days: { readonly span: number; readonly caption: string };
  /** One record, in two halves: the numbers, and what somebody wrote. */
  readonly record: {
    readonly numbersHead: string;
    readonly noteHead: string;
    /** Each row of the numbers: what it is, and its value. */
    readonly rows: readonly (readonly [string, string])[];
    /** The note, line by line. An empty line is a gap. */
    readonly note: readonly string[];
    /** Which line of the note the cursor marks. */
    readonly marked: number;
    readonly caption: string;
  };
  /** Every stay, and how many of them came back. */
  readonly stays: {
    readonly total: number;
    readonly back: number;
    readonly each: string;
    readonly sorted: string;
  };
  /** The numbers one note becomes, and the few that are kept. */
  readonly squeeze: {
    readonly all: number;
    readonly kept: number;
    readonly before: string;
    readonly after: string;
  };
  readonly trees: {
    readonly numbersHead: string;
    readonly wordsHead: string;
    /** About how many trees the model builds. */
    readonly many: number;
    readonly caption: string;
  };
  /** The patients who came back, and how many of them were found. */
  readonly found: {
    readonly total: number;
    readonly alone: number;
    readonly both: number;
    /** The two percentages, written as they are on the page. */
    readonly fromPercent: number;
    readonly toPercent: number;
    readonly aloneLabel: string;
    readonly bothLabel: string;
    readonly caption: string;
  };
  readonly measures: {
    readonly rows: readonly Measure[];
    readonly caption: string;
  };
  readonly clues: {
    readonly names: readonly string[];
    readonly caption: string;
  };
  readonly hospital: { readonly caption: string };
};

/** Everything the research page says. */
export type ResearchPage = {
  /** The one big word, and the browser tab's title. */
  readonly heading: string;
  /** For the browser tab and for search results. */
  readonly description: string;
  readonly parts: readonly StagePart<ResearchScene>[];
  readonly drawings: ResearchDrawings;
};

/* ---- The about page ---- */

/** A month, counted the way a person writes it: month 1 is January. */
export type Month = {
  readonly year: number;
  readonly month: number;
};

/** One bar on the timeline. Both its months are counted in. */
export type Span = {
  readonly label: string;
  readonly from: Month;
  readonly to: Month;
  /** True where the label is written after the bar, not inside it. */
  readonly after: boolean;
};

/** Every word and number inside an about drawing. */
export type AboutDrawings = {
  /** The grey words under the photo as the cursor crosses it. */
  readonly layers: {
    readonly pixels: string;
    readonly numbers: string;
    readonly bits: string;
  };
  /** The years, and the three spans drawn across them. */
  readonly years: {
    /** The first year written along the top. */
    readonly first: number;
    /** How many years the timeline covers. */
    readonly span: number;
    readonly bars: readonly Span[];
  };
  /** The crowd at E-Summit: one dot a person. */
  readonly crowd: { readonly many: number; readonly caption: string };
  readonly ridge: { readonly caption: string };
};

/** Everything the about page says. */
export type AboutPage = {
  /** The one big word, and the browser tab's title. */
  readonly heading: string;
  /** For the browser tab and for search results. */
  readonly description: string;
  readonly parts: readonly StagePart<AboutScene>[];
  readonly drawings: AboutDrawings;
};

/* ---- Project pages ---- */

/** A picture, at its real pixel size. It is never shown larger than that. */
export type Picture = {
  readonly src: string;
  readonly width: number;
  readonly height: number;
  /** What the picture shows, for anyone who cannot see it. */
  readonly alt: string;
  readonly caption: string;
};

export type Table = {
  readonly head: readonly string[];
  readonly rows: readonly (readonly string[])[];
};

/** One bar: one engine's number inside one group. */
export type Bar = {
  readonly engine: string;
  /** The number exactly as it is written on the page. The bar length reads it. */
  readonly value: string;
  /** True for my own engine. Its bar is blue; the others are grey. */
  readonly mine: boolean;
};

/** The bars that stand together, under one label. */
export type Group = {
  readonly label: string;
  readonly bars: readonly Bar[];
};

/** A bar chart, drawn in the page. Every bar starts at zero. */
export type Chart = {
  readonly title: string;
  readonly groups: readonly Group[];
};

/** One line of a two-sided entry: what it is, and how much. */
export type Entry = {
  readonly label: string;
  readonly amount: string;
};

/** One side of a two-sided entry. The total is the sum of the lines. */
export type Side = {
  readonly head: string;
  readonly lines: readonly Entry[];
  readonly total: Entry;
};

/** Both sides of one entry, drawn in the page as two columns. */
export type Sides = {
  readonly left: Side;
  readonly right: Side;
  readonly caption: string;
};

/**
 * One piece of a section. A section can hold any number of these, in any
 * order, so a page can be three sentences or ten sections.
 * Backticks in `text` mark a word of code.
 */
export type Block =
  | { readonly kind: "text"; readonly text: string }
  | { readonly kind: "note"; readonly text: string }
  | { readonly kind: "steps"; readonly steps: readonly string[] }
  | { readonly kind: "table"; readonly table: Table }
  | { readonly kind: "chart"; readonly chart: Chart }
  | { readonly kind: "sides"; readonly sides: Sides }
  | { readonly kind: "picture"; readonly picture: Picture };

/** A part of a page. The heading is null where the writing runs on. */
export type Section = {
  readonly heading: string | null;
  readonly blocks: readonly Block[];
};

/** The two versions of a project page. Simple is the default. */
export type View = "simple" | "in-depth";

/** Everything a project page says. Either version may be empty. */
export type ProjectPage = {
  readonly slug: string;
  readonly oneLine: string;
  readonly tools: string;
  /** Null where there is no public repository. */
  readonly source: Link | null;
  /** A status word at the top of the page, in both versions. Null for none. */
  readonly label: string | null;
  /** For the browser tab and for search results. */
  readonly description: string;
  readonly simple: readonly Section[];
  readonly inDepth: readonly Section[];
};

/**
 * One row on the projects list page: a name, what it is, and one line.
 * Built from the project and its page, so the words have one source.
 */
export type ProjectRow = {
  readonly slug: string;
  readonly name: string;
  readonly kind: string;
  readonly colour: Colour;
  /** A status word beside the kind, as on the project's own page. */
  readonly label: string | null;
  /**
   * The very dark shade of the project's colour that lies behind the row
   * while it is hovered, focused or pressed. Not one of the four flat
   * colours, which stay as they are.
   */
  readonly shade: string;
  readonly line: string;
  /** One more fact. It shows only while the row is open. */
  readonly detail: string | null;
  /** A short tools list. It shows only while the row is open. */
  readonly tools: string | null;
  /** The project's code, where there is a public repository. */
  readonly source: Link | null;
  readonly href: string;
};

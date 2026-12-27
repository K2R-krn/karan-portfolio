/** Every word on the site lives in src/content. Its source is docs/CONTENT.md. */

/** The four flat project colours. Hex values live in CSS. */
export type Colour = "orange" | "blue" | "pink" | "green";

export type Link = {
  readonly label: string;
  readonly href: string;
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

export type Before = {
  readonly heading: readonly string[];
  readonly roles: readonly Role[];
};

export type Hero = {
  readonly word: string;
  readonly intro: string;
  readonly status: string;
  /** Under the name, while the name is the name. */
  readonly hint: string;
  /** Under the name, while a visitor's own word is up there. */
  readonly hintTyping: string;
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

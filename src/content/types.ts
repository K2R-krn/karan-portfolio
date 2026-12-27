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

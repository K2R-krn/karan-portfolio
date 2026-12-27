import Link from "next/link";
import type { Caption, Lanes as LanesWords, Ledger as LedgerWords, Project } from "@/content";
import styles from "./Film.module.css";

/** The film hands each drawing the element the cursor shrinks into. */
type SlotRef = (el: HTMLElement | null) => void;

/**
 * The words behind the colour. Every project's scene says the same four
 * things, in the same four places.
 */
export function SceneWords({ project }: { project: Project }) {
  const { say, about, page, tools, result, note } = project.scene;
  return (
    <div className={styles.words}>
      <p className="say">{say}</p>
      <div className="dim">
        <p>
          {about.text}{" "}
          <Link
            className={about.link ? `${styles.source} ${styles.gap}` : styles.source}
            href={page.href}
            aria-label={`${page.label} about ${project.name}`}
          >
            {page.label}
          </Link>
          {about.link && (
            <>
              {" "}
              <a className={styles.source} href={about.link.href}>
                {about.link.label}
              </a>
            </>
          )}
        </p>
        <p>{tools}</p>
      </div>
      <div>
        <p>{result}</p>
        {note && <p className="dim">{note}</p>}
      </div>
    </div>
  );
}

/** The two grey words under a drawing. */
export function Cap({ caption }: { caption: Caption | null }) {
  if (!caption) return null;
  return (
    <div className={styles.cap}>
      <span>{caption.left}</span>
      <span>{caption.right}</span>
    </div>
  );
}

/** One bar per commit. The slow one is a gap the cursor fills. */
const SLOW = 30;
const BARS = Array.from({ length: 44 }, (_, i) =>
  i === SLOW
    ? null
    : (40 + 5 * Math.sin(i * 12.9898) * Math.cos(i * 4.13)).toFixed(1),
);

export function Bars({ slotRef }: { slotRef: SlotRef }) {
  return (
    <div className={styles.bars} aria-hidden="true">
      {BARS.map((height, i) =>
        height === null ? (
          <b key={i} ref={slotRef} style={{ height: "100%", background: "none" }} />
        ) : (
          <b key={i} style={{ height: `${height}%` }} />
        ),
      )}
    </div>
  );
}

/**
 * Two lanes. The top one is the cursor, at full width; the bottom one is the
 * engine it beats. The top label is drawn by the film, over the colour.
 */
export function Lanes({ lanes, slotRef }: { lanes: LanesWords | null; slotRef: SlotRef }) {
  return (
    <div className={styles.lanes}>
      <div>
        <b ref={slotRef} style={{ width: "100%" }} />
      </div>
      <div>
        <b className={styles.other} />
        {lanes && <span>{lanes.other}</span>}
      </div>
    </div>
  );
}

/** Both sides of one entry. The rule between them is the cursor. */
export function Ledger({ ledger, slotRef }: { ledger: LedgerWords | null; slotRef: SlotRef }) {
  return (
    <div className={styles.ledger}>
      {ledger &&
        [ledger.debit, ledger.credit].map((side) => (
          <div key={side.side}>
            <span>
              {side.side}
              <br />
              <span className="dim">{side.detail}</span>
            </span>
            <strong>{side.amount}</strong>
          </div>
        ))}
      <b className={styles.rule} ref={slotRef} />
    </div>
  );
}

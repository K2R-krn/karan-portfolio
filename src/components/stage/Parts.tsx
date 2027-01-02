import Link from "next/link";
import type { StageBlock, StageHold, StagePart, StageStep } from "@/content";
import Keep from "../Keep";
import styles from "./stage.module.css";

/**
 * The words of a page that is scrolled one step at a time. Every word is
 * served as plain HTML and reads in order without the canvas, which only
 * carries the one orange cursor from step to step.
 *
 * The steps carry the name of their drawing in data-scene; the stage reads
 * those names from the page and looks each drawing up in the set the page
 * gave it.
 */
/**
 * Where the phone's own copy of a photo takes over. It is a plain media
 * query, not a width in a srcset: the canvas crops the photo by the file's
 * own width, so the browser has to pick one whole file, not a size.
 */
const PHONE = "(max-width: 480px)";

export function Parts<S extends string>({
  parts,
}: {
  parts: readonly StagePart<S>[];
}) {
  return (
    <main className={styles.main}>
      {parts.map((part, i) =>
        "head" in part ? (
          <Hold key={i} hold={part} />
        ) : (
          <Step key={i} step={part} />
        ),
      )}
    </main>
  );
}

/**
 * A run of steps under one heading. The heading is held at the top of the
 * window by position: sticky until this block ends, so every step but the
 * last of the run passes under it. The first step's drawing has to start
 * when the heading arrives, as it did when the heading was part of it, so
 * that step is marked to be measured from the top of this block.
 */
function Hold<S extends string>({ hold }: { hold: StageHold<S> }) {
  return (
    <div data-held="">
      <div className={styles.head}>
        {hold.head.map((block, i) => (
          <Piece key={i} block={block} caret={false} />
        ))}
      </div>
      {hold.steps.map((step, i) => (
        <Step key={i} step={step} top={i === 0 ? "held" : undefined} />
      ))}
    </div>
  );
}

function Step<S extends string>({
  step,
  top,
}: {
  step: StageStep<S>;
  top?: string;
}) {
  const place =
    step.place === "first"
      ? styles.first
      : step.place === "last"
        ? styles.last
        : "";
  /* The cursor stands at the end of the step's big line, which is not
     always its last block: the end of the research page says one more
     thing under the link. */
  const at = step.blocks.reduce(
    (found, block, i) =>
      block.kind === "heading" || block.kind === "say" ? i : found,
    -1,
  );
  return (
    <section
      className={`${styles.step} ${place}`}
      data-scene={step.scene}
      data-top={top}
    >
      {step.blocks.map((block, i) => (
        <Piece key={i} block={block} caret={step.caret && i === at} />
      ))}
    </section>
  );
}

/** The real text cursor, where a step ends in one. */
function Caret() {
  return <span className={styles.caret} data-caret="" />;
}

function Piece({ block, caret }: { block: StageBlock; caret: boolean }) {
  switch (block.kind) {
    case "heading":
      return (
        <h1>
          {block.text}
          {caret && <Caret />}
        </h1>
      );
    case "name":
      return <h2>{block.text}</h2>;
    case "role":
      return (
        <p className={styles.role}>
          {block.lines.map((row, i) => (
            <span key={row}>
              {i > 0 && <br />}
              {row}
            </span>
          ))}
        </p>
      );
    case "label":
      return <h3>{block.text}</h3>;
    case "say":
      return (
        <p className={styles.say}>
          <Keep text={block.text} />
          {block.link && (
            <>
              {/* A space before it, unless the link is the whole line. */}
              {block.text && " "}
              {/* Inside the site, next/link; out of it, a plain link. */}
              {block.link.href.startsWith("/") ? (
                <Link href={block.link.href} aria-label={block.linkName}>
                  {block.link.label}
                </Link>
              ) : (
                <a href={block.link.href} aria-label={block.linkName}>
                  {block.link.label}
                </a>
              )}
            </>
          )}
          {caret && <Caret />}
        </p>
      );
    case "text":
      return (
        <p>
          <Keep text={block.text} />
        </p>
      );
    case "photo":
      /* A real picture, in the HTML, in the drawing's box: it is there
         before the canvas runs and without it. Once the canvas has drawn
         it the stage marks it, and the page's own stylesheet takes it
         from there. Whichever of the two files the browser picks is
         served whole, at its own size, because the canvas copies it
         screen pixel for screen pixel.

         The <picture> is no box at all, so the <img> inside it is laid
         out exactly where the bare <img> was, and every rule that finds
         it by [data-photo] still finds it. */
      return (
        <picture className={styles.photo}>
          <source media={PHONE} srcSet={block.phone} />
          <img
            data-photo=""
            src={block.src}
            alt={block.alt}
            width={block.width}
            height={block.height}
            fetchPriority="high"
          />
        </picture>
      );
  }
}

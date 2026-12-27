import type { Metadata } from "next";
import Link from "next/link";
import { fullName, menuAway, work } from "@/content";
import type { WorkBlock, WorkHold, WorkStep } from "@/content";
import Stage from "./Stage";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: `${work.heading} \u2014 ${fullName}`,
  description: work.description,
};

/**
 * The work page: three jobs, one step at a time. Every word is served as
 * plain HTML and reads in order without the canvas; the canvas only carries
 * the one orange cursor from the heading, through a drawing for each step,
 * and back to being a text cursor at the end.
 */
export default function WorkPage() {
  return (
    <div className={styles.page}>
      {/* First, so the stage can take the page root from its own parent. */}
      <Stage />

      <nav className={styles.bar}>
        {menuAway.map((item) => (
          <Link key={item.href} href={item.href}>
            {item.label}
          </Link>
        ))}
      </nav>

      <main className={styles.main}>
        {work.parts.map((part, i) =>
          "head" in part ? (
            <Hold key={i} hold={part} />
          ) : (
            <Step key={i} step={part} />
          ),
        )}
      </main>
    </div>
  );
}

/**
 * A run of steps under one heading. The heading is held at the top of the
 * window by position: sticky until this block ends, so every step but the
 * last of the run passes under it. The first step's drawing has to start
 * when the heading arrives, as it did when the heading was part of it, so
 * that step is marked to be measured from the top of this block.
 */
function Hold({ hold }: { hold: WorkHold }) {
  return (
    <div className={styles.held} data-held="">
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

function Step({ step, top }: { step: WorkStep; top?: string }) {
  const place = step.place === "first" ? styles.first : step.place === "last" ? styles.last : "";
  const tail = step.blocks.length - 1;
  return (
    <section
      className={`${styles.step} ${place}`}
      data-scene={step.scene}
      data-top={top}
    >
      {step.blocks.map((block, i) => (
        <Piece key={i} block={block} caret={step.caret && i === tail} />
      ))}
    </section>
  );
}

/** The real text cursor, where a step ends in one. */
function Caret() {
  return <span className={styles.caret} data-caret="" />;
}

function Piece({ block, caret }: { block: WorkBlock; caret: boolean }) {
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
          {block.text}
          {block.link && (
            <>
              {" "}
              <a href={block.link.href}>{block.link.label}</a>
            </>
          )}
          {caret && <Caret />}
        </p>
      );
    case "text":
      return <p>{block.text}</p>;
  }
}

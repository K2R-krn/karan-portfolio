import type { Metadata } from "next";
import Link from "next/link";
import { fullName, menuAway, work } from "@/content";
import type { WorkBlock, WorkStep } from "@/content";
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
        {work.steps.map((step, i) => (
          <Step key={i} step={step} />
        ))}
      </main>
    </div>
  );
}

function Step({ step }: { step: WorkStep }) {
  const place = step.place === "first" ? styles.first : step.place === "last" ? styles.last : "";
  const tail = step.blocks.length - 1;
  return (
    <section className={`${styles.step} ${place}`} data-scene={step.scene}>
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

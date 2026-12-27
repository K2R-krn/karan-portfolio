import type { Metadata } from "next";
import Link from "next/link";
import { fullName, menuAway, work } from "@/content";
import type { Job, WorkBlock, WorkPart } from "@/content";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: `${work.heading} \u2014 ${fullName}`,
  description: work.description,
};

/**
 * The three jobs, newest first. The same bar, type and spacing as a project
 * page: the name is the big thing, and everything a job says is on the page
 * at once, with nothing behind a click or a hover.
 */
export default function WorkPage() {
  return (
    <>
      <nav className={styles.bar}>
        {menuAway.map((item) => (
          <Link key={item.href} href={item.href}>
            {item.label}
          </Link>
        ))}
      </nav>

      <main>
        <header className={styles.head}>
          <h1>{work.heading}</h1>
        </header>

        <article className={styles.body}>
          {work.jobs.map((job) => (
            <Post key={job.name} job={job} />
          ))}

          <p className={styles.closing}>
            {work.closing.text}
            {work.closing.link && (
              <>
                {" "}
                <a href={work.closing.link.href}>{work.closing.link.label}</a>
              </>
            )}
          </p>
        </article>
      </main>
    </>
  );
}

/**
 * One job. A long job and a short one are the same shape: the parts simply
 * run out, so a short job ends where it ends and leaves no gap behind it.
 */
function Post({ job }: { job: Job }) {
  return (
    <section className={styles.job}>
      <h2 className={styles.name}>{job.name}</h2>
      <div className={`dim ${styles.when}`}>
        <p>{job.role}</p>
        <p>{job.dates}</p>
      </div>
      <p className={styles.opening}>{job.opening}</p>
      {job.parts.map((part, i) => (
        <Part key={part.label ?? i} part={part} />
      ))}
    </section>
  );
}

/** A part of a job, under its own small heading where it has one. */
function Part({ part }: { part: WorkPart }) {
  return (
    <div className={styles.part}>
      {part.label && <h3>{part.label}</h3>}
      {part.blocks.map((block, i) => (
        <Piece key={i} block={block} />
      ))}
    </div>
  );
}

function Piece({ block }: { block: WorkBlock }) {
  switch (block.kind) {
    case "text":
      return <p className={styles.text}>{code(block.text)}</p>;
    case "note":
      return <p className={`dim ${styles.note}`}>{code(block.text)}</p>;
    case "list":
      return (
        <ul className={styles.list}>
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
  }
}

/** Backticks in the content mark a word of code, as on the project pages. */
function code(text: string) {
  const parts = text.split("`");
  if (parts.length === 1) return text;
  return parts.map((part, i) =>
    i % 2 ? <code key={i}>{part}</code> : <span key={i}>{part}</span>,
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Bar from "@/components/Bar";
import {
  fullName,
  lostPage,
  projectPage,
  projects,
  readView,
  viewHref,
  views,
} from "@/content";
import type { Block, Chart, Picture, Section, Sides } from "@/content";
import { pageMeta } from "@/lib/meta";
import styles from "./page.module.css";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  const page = projectPage(slug);
  /* This slug has no page: the wrong-address page is what will show, so the
     tab says so too. Without this the tab would fall back to the site's own
     title as soon as the page reached the browser. */
  if (!project || !page) {
    return pageMeta({
      title: `${lostPage.name} \u2014 ${fullName}`,
      description: lostPage.description,
      path: null,
    });
  }
  /* The canonical address is the page itself, whichever version is open:
     In depth is the same page, read another way. */
  return pageMeta({
    title: `${project.name} \u2014 ${fullName}`,
    description: page.description,
    path: `/projects/${slug}`,
  });
}

export default async function ProjectPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  const page = projectPage(slug);
  /* Only the projects with a page of their own exist at this address. */
  if (!project || !page) notFound();

  const view = readView((await searchParams).view);
  const sections = view === "in-depth" ? page.inDepth : page.simple;

  return (
    <>
      <Bar />

      <main>
        <header className={`${styles.head} ${styles[project.colour]}`}>
          <p>{project.kind}</p>
          <h1>{project.name}</h1>
        </header>

        <div className={styles.meta}>
          <p className="say">{page.oneLine}</p>
          <p className="dim">{page.tools}</p>
          {/* The code link and the status word share the last column, and a
              page with neither leaves nothing behind. */}
          {page.source && (
            <p className={styles.aside}>
              <a href={page.source.href}>{page.source.label}</a>
            </p>
          )}
          {page.label && <p className={`dim ${styles.aside}`}>{page.label}</p>}
        </div>

        {/* Real links: they work without JavaScript, and they keep the page
            where it is instead of piling up in the history. */}
        <nav className={styles.views} aria-label="Version">
          {views.map((item) => {
            const on = item.id === view;
            return (
              <Link
                key={item.id}
                href={viewHref(slug, item.id)}
                replace
                scroll={false}
                aria-current={on ? "page" : undefined}
                className={on ? styles.on : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <article className={styles.body}>
          {sections.map((section, i) => (
            <Part key={section.heading ?? i} section={section} />
          ))}
        </article>
      </main>
    </>
  );
}

function Part({ section }: { section: Section }) {
  return (
    <section>
      {section.heading && <h2>{section.heading}</h2>}
      {section.blocks.map((block, i) => (
        <Piece key={i} block={block} />
      ))}
    </section>
  );
}

function Piece({ block }: { block: Block }) {
  switch (block.kind) {
    case "text":
      return <p className={styles.text}>{code(block.text)}</p>;
    case "note":
      return <p className={`dim ${styles.note}`}>{code(block.text)}</p>;
    case "steps":
      return (
        <ol className={styles.steps}>
          {block.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      );
    case "table":
      return (
        <table className={styles.table}>
          <thead>
            <tr>
              {block.table.head.map((cell) => (
                <th key={cell} scope="col">
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.table.rows.map((row) => (
              <tr key={row[0]}>
                {row.map((cell, i) =>
                  i === 0 ? (
                    <th key={i} scope="row">
                      {cell}
                    </th>
                  ) : (
                    <td key={i}>{cell}</td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      );
    case "chart":
      return <Graph chart={block.chart} />;
    case "sides":
      return <TwoSides sides={block.sides} />;
    case "picture":
      return <Shot picture={block.picture} />;
  }
}

/**
 * A bar chart, drawn here, not an image. Every bar starts at zero and is as
 * long as its share of the largest number, so the groups share one scale.
 * The bars themselves are hidden from a screen reader: every number and name
 * is written out beside them, so the chart reads as a short list either way.
 */
function Graph({ chart }: { chart: Chart }) {
  const top = Math.max(
    ...chart.groups.flatMap((group) => group.bars.map((bar) => Number(bar.value))),
  );
  return (
    <figure className={styles.chart}>
      <figcaption>{chart.title}</figcaption>
      {chart.groups.map((group) => (
        <div key={group.label} className={styles.group}>
          <p className={`dim ${styles.threads}`}>{group.label}</p>
          <ul>
            {group.bars.map((bar) => (
              <li key={bar.engine}>
                <span>{bar.engine}</span>
                <span className={styles.value}>{bar.value}</span>
                <span
                  aria-hidden="true"
                  className={
                    bar.mine
                      ? `${styles.amount} ${styles.mine}`
                      : styles.amount
                  }
                  style={{ width: `${(Number(bar.value) / top) * 100}%` }}
                />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </figure>
  );
}

/**
 * Both sides of one entry, as two columns with a thin green line between
 * them, like the ledger on the home page. Each side is a small table, so a
 * screen reader reads "Debit, Cash 500" and every figure keeps its name.
 */
function TwoSides({ sides }: { sides: Sides }) {
  return (
    <figure className={styles.sides}>
      <div className={styles.pair}>
        {[sides.left, sides.right].map((side) => (
          <div key={side.head} className={styles.side}>
            <table>
              <caption>{side.head}</caption>
              <tbody>
                {side.lines.map((line) => (
                  <tr key={line.label}>
                    <th scope="row">{line.label}</th>
                    <td>{line.amount}</td>
                  </tr>
                ))}
                <tr className={styles.sum}>
                  <th scope="row">{side.total.label}</th>
                  <td>{side.total.amount}</td>
                </tr>
              </tbody>
            </table>
          </div>
        ))}
      </div>
      <figcaption>{sides.caption}</figcaption>
    </figure>
  );
}

/**
 * A picture, never larger than its real size, and clickable: the writing
 * inside these is small on a phone.
 */
function Shot({ picture }: { picture: Picture }) {
  return (
    <figure className={styles.shot} style={{ maxWidth: `${picture.width}px` }}>
      <a href={picture.src}>
        <Image
          src={picture.src}
          alt={picture.alt}
          width={picture.width}
          height={picture.height}
          sizes={`(max-width: ${picture.width}px) 100vw, ${picture.width}px`}
        />
      </a>
      <figcaption>{picture.caption}</figcaption>
    </figure>
  );
}

/** Backticks in the content mark a word of code. */
function code(text: string) {
  const parts = text.split("`");
  if (parts.length === 1) return text;
  return parts.map((part, i) =>
    i % 2 ? <code key={i}>{part}</code> : <span key={i}>{part}</span>,
  );
}

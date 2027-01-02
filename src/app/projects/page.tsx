import type { Metadata } from "next";
import Link from "next/link";
import Bar from "@/components/Bar";
import {
  fullName,
  projectRows,
  projectsDescription,
  projectsHeading,
  readMore,
} from "@/content";
import { pageMeta } from "@/lib/meta";
import styles from "./page.module.css";

export const metadata: Metadata = pageMeta({
  title: `${projectsHeading} \u2014 ${fullName}`,
  description: projectsDescription,
  path: "/projects",
});

/**
 * The four projects, one to a row. The name is the link, stretched over the
 * whole row by a pseudo-element, so a click anywhere opens the project and a
 * middle click opens it in a new tab. Source is the only other link, and it
 * sits above the stretched one.
 */
export default function ProjectsPage() {
  return (
    <div className={styles.page}>
      <Bar />

      <main className={styles.main}>
        <h1 className={`dim ${styles.title}`}>{projectsHeading}</h1>

        <ul className={styles.list}>
          {projectRows.map((row) => (
            /* The shade behind the row is the project's own, so it is
               carried in, not written in the stylesheet four times. */
            <li
              key={row.slug}
              className={styles.row}
              style={{ "--shade": row.shade } as React.CSSProperties}
            >
              <h2 className={styles.name}>
                <Link
                  href={row.href}
                  className={styles.open}
                  /* The stretched link is the whole row, words and all, so
                     what is recorded is this short name instead. */
                  data-track={`${row.name} row`}
                >
                  {/* The name is scaled from here, inside the link, so the
                      link's stretched pseudo-element still measures itself
                      against the row and not against a scaled box. The
                      cursor after the name is drawn by ::after, so it takes
                      its place in the line from the start and nothing moves
                      when it shows. */}
                  <span className={`${styles.word} ${styles[row.colour]}`}>
                    {row.name}
                  </span>
                </Link>
              </h2>

              <span className={styles.about}>
                <span className="dim">{row.kind}</span>
                {row.label && <span className="dim">{row.label}</span>}
                <span className={styles.line}>{row.line}</span>

                {/* Only the open row shows these. Closed, they are hidden
                    from the pointer and from Tab as well as from sight. */}
                <span className={styles.details}>
                  <span className={styles.inner}>
                    {row.detail && <span>{row.detail}</span>}
                    {row.tools && <span className="dim">{row.tools}</span>}
                    <span className={styles.links}>
                      <span className={styles.cue} aria-hidden="true">
                        {readMore}
                      </span>
                      {row.source && (
                        <a className={styles.source} href={row.source.href}>
                          {row.source.label}
                        </a>
                      )}
                    </span>
                  </span>
                </span>
              </span>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

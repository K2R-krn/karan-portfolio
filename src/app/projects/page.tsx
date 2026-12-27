import type { Metadata } from "next";
import Link from "next/link";
import {
  fullName,
  menuAway,
  projectRows,
  projectsDescription,
  projectsHeading,
} from "@/content";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: `${projectsHeading} \u2014 ${fullName}`,
  description: projectsDescription,
};

/**
 * The four projects, one to a row. The whole row is one link, so a middle
 * click or a long press opens the page in a new tab.
 */
export default function ProjectsPage() {
  return (
    <>
      <nav className={styles.bar}>
        {menuAway.map((item) => (
          <Link key={item.href} href={item.href}>
            {item.label}
          </Link>
        ))}
      </nav>

      <main className={styles.main}>
        <h1 className={`dim ${styles.title}`}>{projectsHeading}</h1>

        <ul className={styles.list}>
          {projectRows.map((row) => (
            <li key={row.slug}>
              {/* The shade behind the row is the project's own, so it is
                  carried in, not written in the stylesheet four times. */}
              <Link
                href={row.href}
                className={styles.row}
                style={{ "--shade": row.shade } as React.CSSProperties}
              >
                {/* The cursor after the name is drawn by ::after, so it takes
                    its place in the line from the start and nothing moves
                    when it shows. */}
                <h2 className={`${styles.name} ${styles[row.colour]}`}>
                  {row.name}
                </h2>
                <span className={styles.about}>
                  <span className="dim">{row.kind}</span>
                  {row.label && <span className="dim">{row.label}</span>}
                  <span className={styles.line}>{row.line}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}

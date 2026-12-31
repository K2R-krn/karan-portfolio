import type { Metadata } from "next";
import Link from "next/link";
import { fullName, lostPage, menuAway } from "@/content";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: `${lostPage.name} \u2014 ${fullName}`,
  description: lostPage.description,
};

/**
 * What any address the site has no page for shows, including a project slug
 * that doesn't exist: the big word, what happened, and three ways out. One
 * black screen of plain HTML, with nothing in it that runs in the browser.
 */
export default function NotFound() {
  return (
    <div className={styles.page}>
      <nav className={styles.bar}>
        {menuAway.map((item) => (
          <Link key={item.href} href={item.href}>
            {item.label}
          </Link>
        ))}
      </nav>

      <main className={styles.main}>
        <div className={styles.top}>
          {/* Only something to look at. The heading under it says the same
              thing in words, so a screen reader hears that first. */}
          <p className={styles.code} aria-hidden="true">
            {lostPage.code}
            <span className={styles.caret} />
          </p>
          <h1 className="say">{lostPage.heading}</h1>
          <p className="dim">{lostPage.lead}</p>
        </div>

        <ul className={styles.ways}>
          {lostPage.ways.map((way) => (
            <li key={way.href}>
              <Link href={way.href}>{way.label}</Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

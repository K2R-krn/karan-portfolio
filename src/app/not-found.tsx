import type { Metadata } from "next";
import Link from "next/link";
import { fullName, lostPage, menuAway } from "@/content";
import Lost from "./Lost";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: `${lostPage.name} \u2014 ${fullName}`,
  description: lostPage.description,
};

/**
 * What any address the site has no page for shows, including a project slug
 * that doesn't exist: the big word, what happened, and every page of the
 * site. One black screen of plain HTML. The typing over the big word is the
 * one thing here that runs in the browser, and the screen stands without it.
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
        <Lost>
          <h1 className="say">{lostPage.heading}</h1>
          <p className="dim">{lostPage.lead}</p>
        </Lost>
      </main>
    </div>
  );
}

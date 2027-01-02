import type { Metadata } from "next";
import Bar from "@/components/Bar";
import { fullName, lostPage } from "@/content";
import { pageMeta } from "@/lib/meta";
import Lost from "./Lost";
import styles from "./not-found.module.css";

/* No address of its own: every wrong address shows this one page, so there
   is nothing for it to be the canonical of, and nothing to index. */
export const metadata: Metadata = pageMeta({
  title: `${lostPage.name} \u2014 ${fullName}`,
  description: lostPage.description,
  path: null,
});

/**
 * What any address the site has no page for shows, including a project slug
 * that doesn't exist: the big word, what happened, and every page of the
 * site. One black screen of plain HTML. The typing over the big word is the
 * one thing here that runs in the browser, and the screen stands without it.
 */
export default function NotFound() {
  return (
    <div className={styles.page}>
      <Bar />

      <main className={styles.main}>
        <Lost>
          <h1 className="say">{lostPage.heading}</h1>
          <p className="dim">{lostPage.lead}</p>
        </Lost>
      </main>
    </div>
  );
}

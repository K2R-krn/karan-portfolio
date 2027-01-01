"use client";

import Link from "next/link";
import { menuAway } from "@/content";
import { JumpButton } from "./Jump";
import styles from "./Bar.module.css";

/**
 * The bar at the top of every page but the home page. The home page's own bar
 * scrolls its screens instead, and keeps its own component.
 *
 * @param fixed True where the page scrolls under its bar, as the work,
 *              research and about pages do.
 */
export default function Bar({ fixed = false }: { fixed?: boolean }) {
  return (
    <nav className={fixed ? `${styles.bar} ${styles.fixed}` : styles.bar}>
      {menuAway.map((item) => (
        <Link key={item.href} href={item.href}>
          {item.short ? (
            <>
              <span className={styles.long}>{item.label}</span>
              <span className={styles.short} aria-hidden="true">
                {item.short}
              </span>
            </>
          ) : (
            item.label
          )}
        </Link>
      ))}
      <JumpButton />
    </nav>
  );
}

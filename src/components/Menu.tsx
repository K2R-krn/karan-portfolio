"use client";

import { menu } from "@/content";
import { WORK, filmId, menuId } from "./filmStops";
import styles from "./Menu.module.css";

/**
 * The fixed menu. Its links turn dark where a light screen is behind them:
 * the Before section, or the film's coloured window. The film's one frame
 * loop writes those colours, so there is no loop of its own here.
 */
export default function Menu() {
  /** Menu links scroll smoothly, or jump when motion is turned down. */
  function go(event: React.MouseEvent<HTMLAnchorElement>, href: string) {
    event.preventDefault();
    const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    let y = 0;

    if (href === "#work") {
      /* The moment Benchwarden's name fills the screen. */
      const film = document.getElementById(filmId);
      y = (film ? film.offsetTop : 0) + WORK * innerHeight;
    } else if (href !== "#top") {
      const target = document.querySelector(href);
      if (target) y = target.getBoundingClientRect().top + scrollY;
    }

    scrollTo({ top: y, behavior: calm ? "auto" : "smooth" });
  }

  return (
    <nav className={styles.nav} id={menuId}>
      {menu.map((item) => (
        <a key={item.href} href={item.href} onClick={(e) => go(e, item.href)}>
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
        </a>
      ))}
    </nav>
  );
}

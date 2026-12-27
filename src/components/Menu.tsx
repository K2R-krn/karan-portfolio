"use client";

import { useEffect, useRef } from "react";
import { menu } from "@/content";
import styles from "./Menu.module.css";

/**
 * The fixed menu. Its links turn dark while the light Before section is
 * behind them. Part B adds the second case from the draft: a link also turns
 * dark while the film's coloured window is under it.
 */
export default function Menu() {
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    const links = Array.from(nav.querySelectorAll("a"));
    let frame = requestAnimationFrame(function paint() {
      const before = document.getElementById("before");
      const box = before?.getBoundingClientRect();
      const paper = !!box && box.top < 30 && box.bottom > 30;
      for (const link of links) link.style.color = paper ? "#000" : "";
      frame = requestAnimationFrame(paint);
    });

    return () => cancelAnimationFrame(frame);
  }, []);

  /** Menu links scroll smoothly, or jump when motion is turned down. */
  function go(event: React.MouseEvent<HTMLAnchorElement>, href: string) {
    event.preventDefault();
    const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const top = document.getElementById("top");
    let y = 0;

    if (href === "#top") {
      y = 0;
    } else if (href === "#work") {
      // Part B points this at the film. For now it stops at the end of
      // the first screen.
      y = top ? top.offsetTop + top.offsetHeight : innerHeight;
    } else {
      const target = document.querySelector(href);
      if (target) y = target.getBoundingClientRect().top + scrollY;
    }

    scrollTo({ top: y, behavior: calm ? "auto" : "smooth" });
  }

  return (
    <nav className={styles.nav} ref={navRef}>
      {menu.map((item) => (
        <a key={item.href} href={item.href} onClick={(e) => go(e, item.href)}>
          {item.label}
        </a>
      ))}
    </nav>
  );
}

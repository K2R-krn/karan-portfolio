"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { before } from "@/content";
import styles from "./Before.module.css";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/**
 * Past roles. Scrolling moves through them, and the mouse can pick one.
 * Never behind a click.
 */
export default function Before() {
  const sectionRef = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const onScroll = () => {
      const box = section.getBoundingClientRect();
      if (box.top < innerHeight && box.bottom > 0) {
        const run = box.height - innerHeight;
        if (run <= 0) return;
        setCurrent(Math.min(3, Math.floor(clamp((-box.top / run) * 1.02) * 4)));
      }
    };

    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section className={styles.before} id="before" ref={sectionRef}>
      <div className={styles.in}>
        {/* The heading and its one link count as a single row, so the
            screen still holds the names at the foot of it. */}
        <div>
          <p className="say">
            {before.heading.map((line, i) => (
              <span key={line}>
                {i > 0 && <br />}
                {line}
              </span>
            ))}
          </p>
          <p className={styles.more}>
            <Link href={before.more.href} aria-label={before.moreName}>
              {before.more.label}
            </Link>
          </p>
        </div>
        <div className={styles.pair}>
          <ul className={styles.names}>
            {before.roles.map((role, i) => (
              <li
                key={role.name}
                className={i === current ? styles.on : undefined}
                onPointerMove={(e) => {
                  if (e.pointerType === "mouse" && (e.movementX || e.movementY))
                    setCurrent(i);
                }}
              >
                {role.name}
              </li>
            ))}
          </ul>
          <div className={styles.tales}>
            {before.roles.map((role, i) => (
              <div
                key={role.name}
                className={i === current ? styles.on : undefined}
              >
                <h3>{role.title}</h3>
                <p>{role.lead}</p>
                <p>
                  {role.note.text}
                  {role.note.link && (
                    <> <a href={role.note.link.href}>{role.note.link.label}</a></>
                  )}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

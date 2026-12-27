"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Film.module.css";

/**
 * Kestrel's drawing: four cores, each sharing its time between six programs.
 * One program is a gap the cursor fills. Touching a program crashes it, and
 * the core carries on; the program comes back a moment later.
 */

type Program = { readonly name: string; readonly share: number; readonly slot?: true };

/** Each row is a core. The shares are flex, so a row always fills its width. */
const PLAN: readonly (readonly Program[])[] = [
  [
    { name: "sh", share: 14 },
    { name: "edit", share: 22 },
    { name: "ping", share: 9 },
    { name: "sort", share: 18 },
    { name: "sh", share: 12 },
    { name: "cat", share: 25 },
  ],
  [
    { name: "count", share: 20 },
    { name: "cat", share: 12 },
    { name: "edit", share: 26 },
    { name: "sh", share: 10 },
    { name: "ping", share: 18, slot: true },
    { name: "sort", share: 14 },
  ],
  [
    { name: "sort", share: 10 },
    { name: "ping", share: 24 },
    { name: "sh", share: 16 },
    { name: "count", share: 22 },
    { name: "cat", share: 14 },
    { name: "edit", share: 14 },
  ],
  [
    { name: "edit", share: 18 },
    { name: "sh", share: 13 },
    { name: "sort", share: 23 },
    { name: "cat", share: 17 },
    { name: "count", share: 11 },
    { name: "ping", share: 18 },
  ],
];

const CRASHED = "killed";
const BEAT = 800;
const BACK = 1900;

export default function Cores({ slotRef }: { slotRef: (el: HTMLElement | null) => void }) {
  const [beat, setBeat] = useState(0);
  const [dead, setDead] = useState<ReadonlySet<string>>(new Set());
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  /* The running program moves along each core, two steps apart per core. */
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const id = setInterval(() => setBeat((b) => b + 1), BEAT);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const running = timers.current;
    return () => {
      running.forEach(clearTimeout);
      running.clear();
    };
  }, []);

  function kill(key: string) {
    if (timers.current.has(key)) return;
    setDead((old) => new Set(old).add(key));
    timers.current.set(
      key,
      setTimeout(() => {
        timers.current.delete(key);
        setDead((old) => {
          const next = new Set(old);
          next.delete(key);
          return next;
        });
      }, BACK),
    );
  }

  return (
    <div className={styles.cores}>
      {PLAN.map((core, row) => (
        <div key={row}>
          {core.map((program, i) => {
            const key = `${row}-${i}`;
            const gone = dead.has(key);
            const running = !program.slot && i === (beat + row * 2) % core.length;
            return (
              <b
                key={key}
                ref={program.slot ? slotRef : undefined}
                className={[running && styles.run, gone && styles.dead]
                  .filter(Boolean)
                  .join(" ")}
                style={{ flex: program.share }}
                onPointerEnter={program.slot ? undefined : () => kill(key)}
                onPointerDown={program.slot ? undefined : () => kill(key)}
              >
                {gone ? CRASHED : program.name}
              </b>
            );
          })}
        </div>
      ))}
    </div>
  );
}

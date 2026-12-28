"use client";

import { useEffect, useRef } from "react";
import { ORANGE, clamp, io, mix, poly, seg } from "./paint";
import type { Pen, Pt, Quad, Scene, StageOptions } from "./paint";
import styles from "./stage.module.css";

/**
 * The one orange cursor. It leaves the heading, becomes a part of each
 * drawing on the way down the page, and goes back to being a text cursor
 * after the last link.
 *
 * The canvas sits over the page and is read by nobody: every word it draws
 * is beside it in the page as well. The words themselves are served as
 * plain HTML, so the page reads the same with this turned off.
 *
 * The drawings are the page's own: each step carries the name of its
 * drawing, and the page hands in the set those names are looked up in.
 *
 * A page can also ask for the few things in `options`. Every one of them
 * is left out by /work and /research, which are laid out and moved here
 * exactly as they were before any of them existed.
 */
export default function Stage({
  scenes,
  options,
}: {
  scenes: Record<string, Scene>;
  options?: StageOptions;
}) {
  const cvRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const how: StageOptions = options ?? {};
    /* Steps whose drawings are the same picture, so the one does not have
       to fade into the other. */
    const shares = new Set(how.shared ?? []);

    const cv = cvRef.current;
    const c = cv?.getContext("2d");
    /* The canvas is the page root's own child, so this is the page. */
    const root = cv?.parentElement;
    if (!cv || !c || !root) return;

    const steps = Array.from(
      root.querySelectorAll<HTMLElement>("[data-scene]"),
    ).filter((e) => (e.dataset.scene ?? "") in scenes);
    if (!steps.length) return;

    /* Each step's drawing, looked up once by the name the step carries. */
    const names = steps.map((e) => e.dataset.scene as string);
    const draw: Scene[] = names.map((name) => scenes[name]);
    const carets = steps.map((e) =>
      e.querySelector<HTMLElement>("[data-caret]"),
    );

    /* A step can begin where an outer block begins. The heading that used
       to be the top of a step is held above it now, so the step reaches up
       to the held block and its drawing still starts when that arrives. */
    const tops = steps.map((e) =>
      e.dataset.top === "held"
        ? (e.closest<HTMLElement>("[data-held]") ?? e)
        : e,
    );

    const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    let live = true;
    let W = 1;
    let V = 1;

    const pen: Pen = {
      c,
      s: { x: 0, y: 0, w: 1, h: 1 },
      win: { w: 1, h: 1 },
      d: 1,
      pad: 16,
      wide: true,
      mouse: null,
      calm,
      /* The real family name next/font made, read from the page itself. */
      family: getComputedStyle(root).fontFamily,
      spun: 0,
      el: steps[0],
      over: null,
      clear: () => {
        pen.over = null;
      },
    };

    /* The canvas draws the cursor now, so the one in the page gives up its
       colour and keeps only its place in the line. */
    for (const el of carets) if (el) el.style.background = "none";
    root.dataset.live = "";

    /* ---- The stage, and the box each drawing gets ---- */

    const size = () => {
      const d = Math.min(how.dense ?? 2, devicePixelRatio || 1);
      W = document.documentElement.clientWidth;
      V = innerHeight;
      cv.width = W * d;
      cv.height = V * d;
      c.setTransform(d, 0, 0, d, 0, 0);
      pen.wide = W >= 900;
      pen.win = { w: W, h: V };
      pen.d = d;
      const pad = clamp(W * 0.02, 16, 30);
      pen.pad = pad;
      /* How far down a narrow screen the drawing starts. */
      const top = how.top ?? 58;
      pen.s = pen.wide
        ? { x: W * 0.52, y: V * 0.13, w: W * 0.48 - pad, h: V * 0.74 }
        : { x: pad, y: top, w: W - pad * 2, h: V * 0.46 - top - 30 };
      /* A picture copied into a box that lands between two screen pixels
         goes soft, so the box can be asked for whole ones. */
      if (how.whole)
        for (const k of ["x", "y", "w", "h"] as const)
          pen.s[k] = Math.round(pen.s[k] * d) / d;
    };

    /* ---- One frame ---- */

    let cur = 0;
    let prev = -1;
    /* How far the cursor has come from the last drawing to this one. */
    let k = 1;
    let from: Quad | null = null;
    let shown: Quad | null = null;
    let last = 0;
    /* Where the step being left behind had got to, held while it fades. */
    let ptAt = 0;

    const frame = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;

      /* The step the line across the screen is on is the one in hand. */
      const L = pen.wide ? V * 0.62 : V * 0.74;
      const R = steps.map((e, j) => {
        const r = e.getBoundingClientRect();
        if (tops[j] === e) return { top: r.top, height: r.height };
        const top = tops[j].getBoundingClientRect().top;
        return { top, height: r.bottom - top };
      });
      /* At the very top of the page a page can ask to stay on its first
         step, whatever else has already reached the line. */
      const atTop = (how.holdFirst ?? false) && scrollY <= 4;
      let i = 0;
      R.forEach((r, j) => {
        if (r.top <= L && (j === 0 || !atTop)) i = j;
      });
      if (!atTop && scrollY + V >= document.documentElement.scrollHeight - 4)
        i = steps.length - 1;

      if (i !== cur || !shown) {
        prev = shown ? cur : -1;
        from = shown;
        cur = i;
        k = shown && !calm ? 0 : 1;
        pen.spun = 0;
        steps.forEach((e, j) => e.classList.toggle(styles.on, j === i));
      }

      k = Math.min(1, k + dt / 750);
      const e = io(k);
      const t = clamp((L - R[cur].top) / R[cur].height);
      c.clearRect(0, 0, W, V);
      const edge = cur === 0 || cur === steps.length - 1;
      /* The two drawings are one picture: the cursor crosses it, and
         nothing behind the cursor has to fade. */
      const same = prev >= 0 && shares.has(names[prev]) && shares.has(names[cur]);

      /* On a narrow screen the drawing has the top of the window, so the
         words run under a black panel instead of through the drawing. */
      if (!pen.wide) {
        const was = prev <= 0 || prev === steps.length - 1;
        const a = how.ends ? 1 : edge ? (was ? 0 : 1 - e) : was ? e : 1;
        if (a > 0) {
          c.fillStyle = "#000";
          c.fillRect(0, 0, W, V * 0.46 * a);
        }
      }

      /* The drawing being left behind fades out under the new one. */
      if (prev >= 0 && k < 0.35 && !same) {
        c.globalAlpha = 1 - k / 0.35;
        pen.clear();
        pen.el = steps[prev];
        draw[prev](pen, calm ? 1 : ptAt, now, 0);
        if (how.overFade && pen.over) pen.over();
      } else ptAt = t;

      c.globalAlpha = same ? 1 : seg(k, 0.4, 1);
      pen.clear();
      pen.el = steps[cur];
      const to = draw[cur](pen, t, now, dt);
      c.globalAlpha = 1;

      /* The cursor travels corner by corner, the leading pair first. */
      const q: Quad =
        k < 1 && from
          ? (to.map((v, j): Pt => {
              const w = io(clamp(k * 1.25 - (j === 0 || j === 3 ? 0.25 : 0)));
              return [
                mix(from![j][0], v[0], w),
                mix(from![j][1], v[1], w),
              ];
            }) as Quad)
          : to;
      shown = q;

      /* At the two ends it is a text cursor again, so it blinks. */
      if (!(edge && k === 1 && !calm && now % 1100 > 620)) poly(pen, q, ORANGE);
      if (pen.over && (how.overFade || k === 1)) {
        c.globalAlpha = how.overFade ? seg(k, 0.4, 1) : 1;
        pen.over();
        c.globalAlpha = 1;
      }

      raf = requestAnimationFrame(frame);
    };

    /* ---- Setup ---- */

    const onMove = (event: MouseEvent) => {
      pen.mouse = [event.clientX, event.clientY];
    };

    size();
    addEventListener("resize", size);
    addEventListener("mousemove", onMove);
    document.fonts?.ready.then(() => {
      if (live) pen.family = getComputedStyle(root).fontFamily;
    });

    /* Drawn once here, so the canvas has the cursor in the same paint that
       takes the colour off the one in the page. */
    let raf = 0;
    frame(performance.now());

    return () => {
      live = false;
      cancelAnimationFrame(raf);
      removeEventListener("resize", size);
      removeEventListener("mousemove", onMove);
      delete root.dataset.live;
      for (const el of carets) if (el) el.style.background = "";
      for (const el of steps) el.classList.remove(styles.on);
    };
  }, [scenes, options]);

  return <canvas className={styles.stage} aria-hidden="true" ref={cvRef} />;
}

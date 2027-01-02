"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { projects } from "@/content";
import type { Colour } from "@/content";
import {
  GONE,
  GROW,
  LATE,
  between,
  clamp,
  io,
  rgb,
  seg,
  type Rect,
} from "@/lib/motion";
import { COL } from "./filmStops";
import styles from "./Grow.module.css";

/**
 * Opens a page, growing it out of the text cursor the way the film does: one
 * flat rectangle starts where the cursor is and fills the window, in the
 * page's own colour, and the page changes behind it. Where that cannot be
 * seen or is not wanted, the page simply opens.
 *
 * @param href  The page to open.
 * @param caret The text cursor the rectangle starts from, as it is on screen.
 */
type Growing = (href: string, caret: Element | null) => void;

const Here = createContext<Growing>(() => {});

export function useGrow(): Growing {
  return useContext(Here);
}

/**
 * True while the colour owns a move. The page arriving under it must not
 * fade in as well: it is not seen until the colour has gone.
 */
let mine = false;

export function claimed(): boolean {
  return mine;
}

/** The four flat colours as numbers, so one can be faded into another. */
const TONE: Record<Colour, readonly number[]> = {
  orange: COL[0],
  blue: COL[1],
  pink: COL[2],
  green: COL[3],
};

/** The address without its # or ? part: what the router calls the path. */
function pathOf(href: string): string {
  return href.split("#")[0].split("?")[0];
}

/** A project page opens in its own colour. Every other page is orange. */
function tone(path: string): readonly number[] {
  const project = projects.find((p) => `/projects/${p.slug}` === path);
  return project ? TONE[project.colour] : TONE.orange;
}

/** The colour that is up now, and everything it has to clean up after. */
type Job = {
  /** The rectangle itself: a popover, so it lies over a modal screen too. */
  readonly el: HTMLElement;
  /** The path it is opening, which the router will say it has reached. */
  readonly to: string;
  readonly deaf: (event: KeyboardEvent) => void;
  readonly blind: (event: Event) => void;
  readonly back: () => void;
  raf: number;
  late: ReturnType<typeof setTimeout> | null;
  /** True once the window is covered and the new address has been asked for. */
  pushed: boolean;
  /** True once the colour is on its way out. */
  going: boolean;
};

/**
 * The colour a typed page grows out of. It wraps the whole site, above the
 * screen for jumping to a page, so the same move works on the home page, on
 * the page for a wrong address and on that screen; and it stays while the
 * page under it changes, which nothing on a page could.
 */
export default function Grow({ children }: { children: ReactNode }) {
  const router = useRouter();
  const here = usePathname();

  /* The callbacks below are made once, so what they need from a render
     reaches them through this. */
  const from = useRef({ router });
  useEffect(() => {
    from.current = { router };
  });

  const job = useRef<Job | null>(null);

  /** Takes the colour away, and gives the keys and the clicks back. */
  const clear = useCallback(() => {
    const run = job.current;
    if (!run) return;
    job.current = null;
    mine = false;
    cancelAnimationFrame(run.raf);
    if (run.late) clearTimeout(run.late);
    removeEventListener("keydown", run.deaf, true);
    removeEventListener("pointerdown", run.blind, true);
    removeEventListener("click", run.blind, true);
    removeEventListener("popstate", run.back);
    run.el.remove();
  }, []);

  /** The colour goes: the new page is there, or has had long enough. */
  const fade = useCallback(() => {
    const run = job.current;
    if (!run || run.going) return;
    run.going = true;
    cancelAnimationFrame(run.raf);
    if (run.late) clearTimeout(run.late);
    run.late = null;
    if (GONE <= 0) {
      clear();
      return;
    }
    const t0 = performance.now();
    const frame = (now: number) => {
      const t = clamp((now - t0) / GONE);
      run.el.style.opacity = String(1 - t);
      if (t >= 1) {
        clear();
        return;
      }
      run.raf = requestAnimationFrame(frame);
    };
    run.raf = requestAnimationFrame(frame);
  }, [clear]);

  const grow = useCallback<Growing>(
    (href, caret) => {
      /* A colour is already up: this is one of the moves it swallows. */
      if (job.current) return;

      const { router: route } = from.current;
      const path = pathOf(href);
      const box = caret?.getBoundingClientRect();
      const el = document.createElement("div");

      /* Nothing to grow out of, nowhere to grow to, no popover to grow in,
         or a visitor who has asked for no motion: the page simply opens,
         and the fade around the page content takes it from there. */
      if (
        GROW <= 0 ||
        !box ||
        !box.width ||
        !box.height ||
        path === location.pathname ||
        typeof el.showPopover !== "function" ||
        matchMedia("(prefers-reduced-motion:reduce)").matches
      ) {
        route.push(href);
        return;
      }

      el.className = styles.colour;
      el.setAttribute("popover", "manual");
      /* One flat colour says nothing: the new page is what there is to hear. */
      el.setAttribute("aria-hidden", "true");
      document.body.append(el);
      try {
        /* Shown after the screen for jumping to a page, so it lies over it. */
        el.showPopover();
      } catch {
        el.remove();
        route.push(href);
        return;
      }

      /* While the colour is up it owns the keyboard: typing, a second Enter,
         "/" and Cmd+K all land here and go nowhere. */
      const deaf = (event: KeyboardEvent) => {
        event.stopImmediatePropagation();
        const k = event.key;
        const hot = (event.metaKey || event.ctrlKey) && (k === "k" || k === "K");
        if (k === "/" || hot) event.preventDefault();
      };

      /* And the clicks. The rectangle is clipped, so a link outside the clip
         would still be under the mouse. */
      const blind = (event: Event) => {
        event.stopImmediatePropagation();
        event.preventDefault();
      };

      /* Back or Forward: a page that has not been asked for yet is dropped,
         and the colour goes either way. */
      const back = () => {
        if (job.current?.pushed) fade();
        else clear();
      };

      addEventListener("keydown", deaf, true);
      addEventListener("pointerdown", blind, true);
      addEventListener("click", blind, true);
      addEventListener("popstate", back);

      const want = tone(path);
      const start: Rect = [box.left, box.top, box.right, box.bottom];
      const t0 = performance.now();

      /** One frame: taller first, then wider, and orange into the page's own. */
      const frame = (clock: number) => {
        const run = job.current;
        if (!run) return;
        const W = el.clientWidth;
        const V = el.clientHeight;
        const t = clamp((clock - t0) / GROW);
        const r = between(start, [0, 0, W, V], t, true);
        el.style.clipPath = `inset(${r[1].toFixed(1)}px ${(W - r[2]).toFixed(1)}px ${(V - r[3]).toFixed(1)}px ${r[0].toFixed(1)}px)`;
        el.style.background = rgb(TONE.orange, want, io(seg(t, 0, 0.7)));
        if (t < 1) {
          run.raf = requestAnimationFrame(frame);
          return;
        }
        /* The window is covered: nobody can see the page change now. */
        run.pushed = true;
        from.current.router.push(href);
      };

      const run: Job = {
        el,
        to: path,
        deaf,
        blind,
        back,
        raf: 0,
        /* However long the page takes, the colour is gone by then. */
        late: LATE > 0 ? setTimeout(fade, LATE) : null,
        pushed: false,
        going: false,
      };
      job.current = run;
      mine = true;

      /* The page is fetched as the growing starts, so it is ready to show
         the moment the window is covered. */
      route.prefetch(href);
      /* The first frame is drawn now, before anything is painted, so the
         rectangle is never seen as anything but the cursor. */
      frame(t0);
    },
    [clear, fade],
  );

  /* The new address is live. One frame lays the page out and the next paints
     it; then the colour has nothing left to hide and goes. */
  useEffect(() => {
    const run = job.current;
    if (!run || !run.pushed || run.going || here !== run.to) return;
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(fade);
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [here, fade]);

  /* Leaving the page for a wrong address is a full page load, so the browser
     may keep this page in memory with the colour still up and hand it back on
     Back. Whatever is left then is stale: it goes at once. Leaving is not the
     moment to clear, because the colour is what covers the move. */
  useEffect(() => {
    const again = (event: PageTransitionEvent) => {
      if (event.persisted) clear();
    };
    addEventListener("pageshow", again);
    return () => removeEventListener("pageshow", again);
  }, [clear]);

  useEffect(() => clear, [clear]);

  return <Here.Provider value={grow}>{children}</Here.Provider>;
}

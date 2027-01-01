"use client";

import { usePathname } from "next/navigation";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  type ReactNode,
} from "react";
import { SOFT } from "@/lib/motion";
import { claimed } from "./Grow";

/**
 * A browser that has already animated a swipe says so on the event. It is in
 * the standard, but not yet in every set of types.
 */
type Swipe = PopStateEvent & { readonly hasUAVisualTransition?: boolean };

/**
 * How long the mark a swipe leaves is worth reading. The route changes in
 * the frames after the event, never much later than this.
 */
const SEEN = 1000;

/**
 * The fade has to be set before the first paint of the new page, and there
 * is nothing to set on the server.
 */
const usePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Every move between pages but one: the new page comes up from black. The one
 * exception is a page opened by typing, which grows out of the text cursor
 * instead and keeps its colour over this.
 *
 * It wraps the page content in the root layout, so there is one of it and it
 * is not built again between a page and a page inside it. Only the opacity is
 * touched, and it is taken off again at the end: a transform or a filter left
 * behind would change what the fixed bar and the pinned film stand against.
 */
export default function Fade({ children }: { children: ReactNode }) {
  const here = usePathname();
  const box = useRef<HTMLDivElement>(null);
  /** The page that is up now. Null until the first one has been painted. */
  const was = useRef<string | null>(null);
  const raf = useRef(0);
  const swipe = useRef(false);

  /* A swipe the browser has animated itself needs nothing from us. */
  useEffect(() => {
    let mark: ReturnType<typeof setTimeout> | null = null;
    const onPop = (event: PopStateEvent) => {
      if (!(event as Swipe).hasUAVisualTransition) return;
      swipe.current = true;
      if (mark) clearTimeout(mark);
      mark = setTimeout(() => {
        swipe.current = false;
      }, SEEN);
    };
    addEventListener("popstate", onPop);
    return () => {
      removeEventListener("popstate", onPop);
      if (mark) clearTimeout(mark);
    };
  }, []);

  usePaint(() => {
    const el = box.current;
    const last = was.current;
    was.current = here;
    /* The first page, or a move that left the path alone: the # and ? parts
       and the Simple / In depth switch are not moves between pages. */
    if (!el || last === null || last === here) return;

    const skip =
      swipe.current ||
      claimed() ||
      SOFT <= 0 ||
      matchMedia("(prefers-reduced-motion:reduce)").matches;
    swipe.current = false;
    cancelAnimationFrame(raf.current);
    if (skip) {
      /* A fade this move cut short leaves nothing of itself behind. */
      el.style.opacity = "";
      return;
    }

    el.style.opacity = "0";
    const t0 = performance.now();
    const frame = (now: number) => {
      const t = (now - t0) / SOFT;
      if (t >= 1) {
        /* Nothing of the fade is left on the page it was for. */
        el.style.opacity = "";
        return;
      }
      el.style.opacity = String(t);
      raf.current = requestAnimationFrame(frame);
    };
    raf.current = requestAnimationFrame(frame);
  }, [here]);

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
    },
    [],
  );

  return <div ref={box}>{children}</div>;
}

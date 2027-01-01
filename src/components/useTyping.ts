"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { TypedWord } from "@/content";
import { look, type Match } from "@/lib/match";
import {
  GIVE_UP,
  GIVE_UP_FROM,
  LIMIT,
  STEP,
  TYPES,
} from "@/lib/typing";

/**
 * The keyboard for a page whose big word can be typed over, on any page that
 * keeps the list of words in sight. It owns the keys and the word, and
 * nothing else: what the page shows for each of these is the page's own.
 *
 * The home page's first screen has its own copy of this inside the film,
 * where the word is also the cursor that opens into the film.
 */
export type Typing = {
  /** What the big word shows now: the visitor's word, or the page's own. */
  readonly shown: string;
  /** True while the visitor's own word is up there, and owns Enter. */
  readonly used: boolean;
  /** What the word means now, as the matcher reads it. Null for nothing. */
  readonly hit: Match | null;
  /** True once the visitor has stopped typing a word nothing matches. */
  readonly lost: boolean;
};

/**
 * @param word  The page's own big word, which the first letter replaces.
 * @param extra Rows only this page knows, such as home on the 404 page.
 * @param beat  Called after every key that lands, so the cursor can stay lit.
 */
export default function useTyping(
  word: string,
  extra: readonly TypedWord[],
  beat?: () => void,
): Typing {
  const [state, setState] = useState<Typing>({
    shown: word,
    used: false,
    hit: null,
    lost: false,
  });

  /* The effect below owns the keyboard and runs once, so everything it needs
     from a render reaches it through this. */
  const router = useRouter();
  const from = useRef({ word, extra, beat, router });
  useEffect(() => {
    from.current = { word, extra, beat, router };
  }, [word, extra, beat, router]);

  useEffect(() => {
    const own = from.current.word;
    const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;

    /* The word as the keys leave it. The state above follows it. */
    let text = own;
    /* True while the visitor's own word is up there. */
    let used = false;
    /* True once a letter has been typed. Until then the next letter takes
       the place of whatever is left of the page's own word. */
    let letter = false;
    let late: ReturnType<typeof setTimeout> | null = null;
    let auto: ReturnType<typeof setInterval> | null = null;

    const show = (hit: Match | null, lost = false) =>
      setState({ shown: text, used, hit, lost });

    const wait = () => {
      if (late) clearTimeout(late);
      late = null;
    };

    /** The page's own word types itself back, a letter at a time. */
    const retype = () => {
      if (auto) clearInterval(auto);
      auto = null;
      if (calm) {
        text = own;
        show(null);
        return;
      }
      auto = setInterval(() => {
        if (!own.startsWith(text)) {
          text = text.slice(0, -1);
        } else if (text === own) {
          if (auto) clearInterval(auto);
          auto = null;
          return;
        } else {
          text = own.slice(0, text.length + 1);
        }
        show(null);
      }, STEP);
    };

    /** Escape: the visitor's word goes, and the page's own comes back. */
    const rest = () => {
      wait();
      used = false;
      letter = false;
      retype();
    };

    /** What the word up there means now. */
    const read = () => {
      wait();
      const hit = look(text, from.current.extra);
      show(hit);
      if (!hit && text.trim().length >= GIVE_UP_FROM) {
        late = setTimeout(() => {
          late = null;
          setState((was) => (was.hit ? was : { ...was, lost: true }));
        }, GIVE_UP);
      }
    };

    /** Enter: open what the word found, or admit the word is unknown. */
    const enter = () => {
      const hit = look(text, from.current.extra);
      if (!hit) {
        wait();
        if (text.trim()) show(null, true);
        return;
      }
      /* The list of words is already on the page, so it opens nothing. */
      if (hit.row.href) from.current.router.push(hit.row.href);
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.isComposing || event.keyCode === 229) return;
      const k = event.key;

      if (k === "Enter") {
        /* Nobody has typed: Enter keeps its normal job on links and buttons. */
        if (!used) return;
        /* The word owns Enter now, even if a link still has the focus. */
        event.preventDefault();
        if (!event.repeat) enter();
        return;
      }

      if (k === "Escape") {
        if (!used) return;
        event.preventDefault();
        rest();
        return;
      }

      /* Tab hands Enter back to the focused link and leaves the word where
         it is, so it can be read while the links are walked through. */
      if (k === "Tab") {
        if (!used) return;
        wait();
        used = false;
        letter = false;
        show(null);
        return;
      }

      /* A space is a letter inside a word, and the page's own key outside one. */
      const space = k === " ";
      if (space && !letter) return;
      if (k === "Backspace" || space) event.preventDefault();
      else if (!TYPES.test(k)) return;

      if (auto) clearInterval(auto);
      auto = null;
      wait();

      if (k === "Backspace") {
        text = text.slice(0, -1);
      } else {
        if (!letter) text = "";
        letter = true;
        if (text.length < LIMIT) text = text + k;
      }
      used = true;
      from.current.beat?.();
      read();
    };

    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("keydown", onKey);
      if (auto) clearInterval(auto);
      if (late) clearTimeout(late);
    };
  }, []);

  return state;
}

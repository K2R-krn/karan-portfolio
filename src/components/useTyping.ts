"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { TypedWord } from "@/content";
import { look, type Match } from "@/lib/match";
import { settling } from "@/lib/track";
import {
  GIVE_UP,
  GIVE_UP_FROM,
  LIMIT,
  STEP,
  TYPES,
  listens,
  taken,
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

/** Everything a page can hand the keys beyond its own big word. */
export type Keys = {
  /** Rows only this page knows, such as home away from the home page. */
  readonly extra?: readonly TypedWord[];
  /** Called after every key that lands, so the cursor can stay lit. */
  readonly beat?: () => void;
  /**
   * Opens what Enter found. The default opens the row's own page; a screen
   * laid over a page, which has to wait for the new one and then close,
   * takes it over with this.
   */
  readonly go?: (row: TypedWord) => void;
  /**
   * What Escape does. By default the visitor's word goes and the page's own
   * word types itself back. A screen that is itself closed by Escape hands
   * the key back to the browser with "page".
   */
  readonly escape?: "word" | "page";
  /**
   * True where this typing lives on a screen laid over the page, rather than
   * on the page itself: then it hears only the keys pressed on that screen,
   * and the page under it hears none.
   */
  readonly above?: boolean;
  /**
   * The letters pressed before these keys were listening, read once as they
   * take over. A letter pressed on a page whose own big word hears nothing
   * opens the screen for jumping to a page and is held for it, so however
   * fast somebody types, no letter is lost and none is read twice.
   */
  readonly seed?: () => string;
};

/**
 * @param word The page's own big word, which the first letter replaces. The
 *             empty word belongs to a screen that starts with nothing up.
 */
export default function useTyping(word: string, keys: Keys = {}): Typing {
  const [state, setState] = useState<Typing>({
    shown: word,
    used: false,
    hit: null,
    lost: false,
  });

  /**
   * The letters seed() handed over, which it hands over only once. In
   * development the effect below runs, is cleaned up and runs again, and the
   * second run would find nothing left to take: it reads them from here
   * instead, so the word keeps the letter the first run already showed. A
   * screen that is closed and opened again is a new one, with none of this.
   */
  const took = useRef("");

  /* The effect below owns the keyboard and runs once in the browser, so
     everything it needs from a render reaches it through this. */
  const router = useRouter();
  const from = useRef({ word, keys, router });
  useEffect(() => {
    from.current = { word, keys, router };
  });

  useEffect(() => {
    const own = from.current.word;
    const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;

    /* The word as the keys leave it. The state above follows it. */
    let text = own;
    /* True while the visitor's own word is up there, and owns Enter. Tab
       hands Enter back and turns this off; the word stays where it is. */
    let used = false;
    /* True while the word up there is the visitor's and not the page's own,
       whoever owns Enter. Escape goes by this, so it still works after Tab. */
    let mine = false;
    /* True once a letter has been typed. Until then the next letter takes
       the place of whatever is left of the page's own word. */
    let letter = false;
    let late: ReturnType<typeof setTimeout> | null = null;
    let auto: ReturnType<typeof setInterval> | null = null;
    /* One typed word is recorded once, and only once it has settled: a word
       the visitor gave up on halfway is never recorded at all. */
    const said = settling();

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
      mine = false;
      letter = false;
      retype();
    };

    /** What the word up there means now. */
    const read = () => {
      wait();
      const hit = look(text, from.current.keys.extra);
      show(hit);
      if (!hit && text.trim().length >= GIVE_UP_FROM) {
        late = setTimeout(() => {
          late = null;
          setState((was) => (was.hit ? was : { ...was, lost: true }));
          /* The line has given up on the word: it has settled. */
          said.settled(text, false);
        }, GIVE_UP);
      }
    };

    /** Enter: open what the word found, or admit the word is unknown. */
    const enter = () => {
      const hit = look(text, from.current.keys.extra);
      if (!hit) {
        wait();
        if (text.trim()) show(null, true);
        said.settled(text, false);
        return;
      }
      /* The word has settled, and it goes out before the page starts to
         change. */
      said.settled(text, true);
      const go = from.current.keys.go;
      if (go) {
        go(hit.row);
        return;
      }
      /* The list of words is already on the page, so it opens nothing. */
      if (hit.row.href) from.current.router.push(hit.row.href);
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.isComposing || event.keyCode === 229) return;
      /* A screen over the page owns the keys while it is up. */
      if (taken(event, from.current.keys.above)) return;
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
        if (from.current.keys.escape === "page") return;
        if (!mine) return;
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
      mine = true;
      from.current.keys.beat?.();
      /* A key landed: whatever settles after this is a new word. */
      said.again();
      read();
    };

    addEventListener("keydown", onKey);

    /* The page's own big word says so, so a letter pressed anywhere else can
       be given to the screen for jumping to a page instead. A screen laid over
       a page says nothing: it hears only what is pressed on it. */
    const quiet = from.current.keys.above ? null : listens(() => true);

    /* Whatever was typed on the way here is this word now, read the moment
       the keys above are listening, so nothing falls between the two. */
    const first = (from.current.keys.seed?.() || took.current).slice(0, LIMIT);
    if (first) {
      took.current = first;
      text = first;
      used = true;
      mine = true;
      letter = true;
      from.current.keys.beat?.();
      read();
    }

    return () => {
      removeEventListener("keydown", onKey);
      quiet?.();
      if (auto) clearInterval(auto);
      if (late) clearTimeout(late);
    };
  }, []);

  return state;
}

"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import {
  hero,
  projects,
  replies,
  typedWords,
  wordList,
  wordListName,
} from "@/content";
import { look, type Match } from "@/lib/match";
import { settling } from "@/lib/track";
import { between, clamp, io, rgb, seg, type Rect } from "@/lib/motion";
import {
  GIVE_UP,
  GIVE_UP_FROM,
  LIMIT,
  LIT,
  STEP,
  TYPES,
  listens,
  longestReply,
  taken,
} from "@/lib/typing";
import { A, COL, END, LEN, WORK, filmId, menuId } from "./filmStops";
import Cores from "./Cores";
import { useGrow } from "./Grow";
import { JumpButton } from "./Jump";
import Keep from "./Keep";
import { Bars, Cap, Lanes, Ledger, SceneWords } from "./Scene";
import styles from "./Film.module.css";

/**
 * How long the name waits before it types itself back, counted from the last
 * key: longer when there is a page to open, so there is time to read the line
 * and press Enter.
 */
const STAY_FOUND = 8000;
const STAY = 4000;

/**
 * The longest line the one line under the name can hold, the resting line
 * included. It is there but unseen, under whatever the line says, so the name,
 * the cursor and everything around the line stay where they are.
 */
const longest = longestReply(replies, typedWords, [
  `${replies.rest.invite} ${replies.rest.how}`,
]);

/**
 * Hides the name before the first paint, so it cannot flash in full and
 * vanish as the typing starts. It stays in the served HTML either way, and
 * the film puts it back if this page was opened part way down.
 *
 * It goes into the page as HTML rather than as a script element of React's
 * own. The parser runs it while it reads the served page, which is the only
 * moment it is wanted; opening this page from another one writes the same
 * HTML into a node that is already in the document, where the browser never
 * runs it, and the effect below blanks the name itself. React renders no
 * script either way, so it has nothing to warn about.
 */
const EARLY = `<script>(function(){var w=document.getElementById("typed");
if(w&&!matchMedia("(prefers-reduced-motion:reduce)").matches&&scrollY<50)w.textContent=""})()</script>`;

/**
 * The film: 13 screens of scroll, one pinned screen, one rectangle. The
 * cursor after the name opens into a full screen of colour for each project,
 * then shrinks into a part of that project's drawing.
 */
export default function Film() {
  const filmRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const winRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const typedRef = useRef<HTMLSpanElement>(null);
  const caretRef = useRef<HTMLSpanElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);
  const restRef = useRef<HTMLSpanElement>(null);
  const sayRef = useRef<HTMLSpanElement>(null);
  const listRef = useRef<HTMLParagraphElement>(null);
  const afterRef = useRef<HTMLParagraphElement>(null);
  const tagRef = useRef<HTMLSpanElement>(null);
  const jobs = useRef<(HTMLElement | null)[]>([]);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const slots = useRef<(HTMLElement | null)[]>([]);

  /* The page a word opens is opened on Enter only. Holding the way there in
     a ref keeps it out of the effect below, which must run once: it owns the
     film's own styles. */
  const grow = useGrow();
  const growRef = useRef(grow);
  useEffect(() => {
    growRef.current = grow;
  }, [grow]);

  const setJob = (i: number) => (el: HTMLElement | null) => {
    jobs.current[i] = el;
  };
  const setCard = (i: number) => (el: HTMLElement | null) => {
    cards.current[i] = el;
  };
  const setSlot = (i: number) => (el: HTMLElement | null) => {
    slots.current[i] = el;
  };

  useEffect(() => {
    const film = filmRef.current;
    const pin = pinRef.current;
    const win = winRef.current;
    const screen = heroRef.current;
    const word = wordRef.current;
    const typed = typedRef.current;
    const caret = caretRef.current;
    const hint = hintRef.current;
    const rested = restRef.current;
    const line = sayRef.current;
    const list = listRef.current;
    const after = afterRef.current;
    const tag = tagRef.current;
    if (!film || !pin || !win || !screen || !word || !typed || !caret) return;
    if (!hint || !rested || !line || !list || !after || !tag) return;

    const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const links = Array.from(
      document.querySelectorAll<HTMLAnchorElement>(`#${menuId} a`),
    );
    const paperSection = document.getElementById("before");

    let live = true;
    let W = 1;
    let V = 1;
    let wordSlot: Rect = [0, 0, 0, 0];
    let marks: Rect[] = [];
    let spots: [number, number][] = [];
    /* The last keystroke. The cursor stops blinking for a moment after one. */
    let busy = 0;

    /* The cursor is the window now, so it gives up its own colour. */
    caret.style.background = "none";

    /* ---- Measuring ---- */

    const rectOf = (el: Element): Rect => {
      const p = pin.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      return [r.left - p.left, r.top - p.top, r.right - p.left, r.bottom - p.top];
    };

    const fitText = (el: HTMLElement, wide: number, tall: number) => {
      el.style.fontSize = "100px";
      el.style.fontSize = Math.min((100 * wide) / el.scrollWidth, tall) + "px";
    };

    /* The size the one big word is given for whatever stands in it now:
       as wide as the screen allows, and never taller than the screen. */
    const fitWord = () => {
      const pad = parseFloat(getComputedStyle(screen).paddingLeft);
      word.style.width = "max-content";
      word.style.fontSize = "100px";
      return Math.min((100 * (W - pad * 2)) / word.offsetWidth, V * 0.55);
    };

    /* The size the full name is given, measured from its first letter to
       its last with the whole of it in place. */
    let nameSize = 0;
    const sizeName = () => {
      const was = typed.textContent;
      typed.textContent = hero.word;
      nameSize = fitWord();
      typed.textContent = was;
    };

    const sizeWord = () => {
      /* The word itself says which size it wants, so the size is right in
         the same breath as the letter. Anything the name begins with, the
         empty word and the whole name included, is the film's own typing
         and is set at the full name's size, whether it is being typed or
         deleted: it never grows or shrinks, and nothing under it moves.
         Any other word is a visitor's, and fills the width from the first
         letter on. */
      word.style.width = "max-content";
      word.style.fontSize =
        (hero.word.startsWith(text) ? nameSize : fitWord()) + "px";
      wordSlot = rectOf(caret);
    };

    const measure = () => {
      W = pin.clientWidth;
      V = pin.clientHeight;
      const pad = parseFloat(getComputedStyle(screen).paddingLeft);
      for (const card of cards.current) {
        const name = card?.querySelector<HTMLElement>("h2");
        if (!name) continue;
        name.style.width = "max-content";
        fitText(name, W - pad * 1.6, V * 0.62);
      }
      sizeName();
      sizeWord();
      spots = links.map((l) => {
        const b = l.getBoundingClientRect();
        return [b.left, b.right];
      });
      marks = slots.current.map((el) => (el ? rectOf(el) : wordSlot));
      /* EdgeRT's label sits over the colour, so the film places it by hand. */
      const lane = marks[1];
      if (lane) {
        tag.style.left = lane[0] + "px";
        tag.style.top = lane[1] + "px";
      }
    };

    /* ---- One frame of the film, and the menu's colour with it ---- */

    const show = (now: number) => {
      const top = film.getBoundingClientRect().top;
      const T = clamp(-top / innerHeight, 0, END);
      const full: Rect = [0, 0, W, V];
      let r: Rect = wordSlot;
      let color = rgb(COL[0], COL[0], 0);
      let blink = 1;
      let cardOn = -1;
      let cardA = 0;
      const a = [0, 0, 0, 0];
      const heroA = 1 - seg(T, A + 0.25, A + 0.6);

      if (T <= A) {
        if (!calm && now - busy > LIT) blink = now % 1100 < 620 ? 1 : 0;
      } else {
        const u = T - A;
        const i = Math.min(4, Math.floor(u / LEN));
        const t = u - i * LEN;
        const from = i ? marks[i - 1] : wordSlot;
        if (t < 0.7) {
          const c = clamp(i === 4 ? t / 0.55 : t / 0.7);
          r = between(from, full, c, true);
          color = rgb(COL[Math.max(0, i - 1)], COL[i], io(seg(c, 0, 0.7)));
          if (i) a[i - 1] = 1 - seg(c, 0, 0.3);
          if (i < 4) {
            cardOn = i;
            cardA = seg(c, 0.35, 0.6);
          }
        } else if (i === 4) {
          r = full;
          color = rgb(COL[4], COL[4], 0);
        } else if (t < 1.15) {
          r = full;
          cardOn = i;
          cardA = 1;
          color = rgb(COL[i], COL[i], 0);
        } else {
          const c = seg(t, 1.15, 1.8);
          r = between(full, marks[i], c, false);
          color = rgb(COL[i], COL[i], 0);
          cardOn = i;
          cardA = 1 - seg(c, 0.05, 0.38);
          a[i] = seg(c, 0.55, 1);
        }
      }

      win.style.clipPath = `inset(${r[1].toFixed(1)}px ${(W - r[2]).toFixed(1)}px ${(V - r[3]).toFixed(1)}px ${r[0].toFixed(1)}px)`;
      win.style.background = color;
      win.style.opacity = String(blink);
      screen.style.opacity = String(heroA);
      screen.style.visibility = heroA ? "visible" : "hidden";
      cards.current.forEach((c, i) => {
        if (c) c.style.opacity = String(i === cardOn ? cardA : 0);
      });
      jobs.current.forEach((j, i) => {
        if (!j) return;
        j.style.opacity = String(a[i]);
        j.style.visibility = a[i] > 0 ? "visible" : "hidden";
      });
      tag.style.opacity = String(a[1]);

      /* Menu colour: dark on a light screen. */
      const b = paperSection?.getBoundingClientRect();
      const paper = !!b && b.top < 30 && b.bottom > 30;
      const lit =
        !!b &&
        b.bottom > 30 &&
        T > A &&
        r[1] < 20 &&
        cardOn !== 1 &&
        !(T > A + LEN && T < A + 2 * LEN);
      links.forEach((l, i) => {
        const spot = spots[i];
        if (!spot) return;
        const x = (spot[0] + spot[1]) / 2;
        l.style.color = paper || (lit && r[0] < x && r[2] > x) ? "#000" : "";
      });
    };

    /* ---- The first screen is a real text field ---- */

    const NAME = hero.word;
    let text = typed.textContent ?? NAME;
    /* True while a visitor's own word is up there, being typed. */
    let used = false;
    /* True while the list of words stands in for the line under the name. */
    let listed = false;
    /* What the word means right now, as the matcher reads it. */
    let hit: Match | null = null;
    let auto: ReturnType<typeof setInterval> | null = null;
    let rest: ReturnType<typeof setTimeout> | null = null;
    /* One typed word is recorded once, and only once it has settled: a word
       the visitor gave up on halfway is never recorded at all. */
    const said = settling();
    let late: ReturnType<typeof setTimeout> | null = null;
    let opening: ReturnType<typeof setTimeout> | null = null;

    const put = (t: string) => {
      text = t;
      typed.textContent = t;
      busy = performance.now();
      sizeWord();
    };

    /**
     * What the one line under the name says. Nothing said is the resting
     * line's turn, and the orange invite with it; anything else is a reply to
     * a word, which is grey. Setting the same words again would make a screen
     * reader say them twice, so it is only written when it really changes.
     */
    const say = (said: string) => {
      if (line.textContent !== said) line.textContent = said;
      rested.hidden = said !== "";
    };

    const retype = () => {
      if (auto) clearInterval(auto);
      auto = setInterval(() => {
        if (!NAME.startsWith(text)) {
          put(text.slice(0, -1));
          return;
        }
        if (text === NAME) {
          if (auto) clearInterval(auto);
          auto = null;
          return;
        }
        put(NAME.slice(0, text.length + 1));
      }, STEP);
    };

    /* The list of words takes the line's place without moving anything: it
       is laid over the line, and the line keeps its room. */
    const showList = (on: boolean) => {
      if (listed === on) return;
      listed = on;
      /* The list waits for Escape, a new word or a scroll, so the timer the
         last key set must not close it under us. */
      if (on) {
        if (rest) clearTimeout(rest);
        if (late) clearTimeout(late);
        rest = null;
        late = null;
      }
      list.hidden = !on;
      hint.style.visibility = on ? "hidden" : "";
      after.style.visibility = on ? "hidden" : "";
    };

    /** Ends the typing: the name types itself back and the line rests. */
    const stop = () => {
      if (rest) clearTimeout(rest);
      if (late) clearTimeout(late);
      rest = null;
      late = null;
      used = false;
      hit = null;
      showList(false);
      say("");
      retype();
    };

    /** What the line says about the word that is up there now. */
    const read = () => {
      hit = look(text);
      /* A page to open is worth reading, so the name waits longer for one. */
      let stay = STAY;
      if (!hit) {
        say(replies.typing);
        if (text.trim().length >= GIVE_UP_FROM) {
          late = setTimeout(() => {
            say(replies.unknown);
            /* The line has given up on the word: it has settled. */
            said.settled(text, false);
          }, GIVE_UP);
        }
      } else if (hit.row.kind === "help") {
        if (hit.how === "exact") {
          showList(true);
          /* The list is up: the word has settled, and it found something. */
          said.settled(text, true);
        } else {
          say(replies.list);
        }
      } else if (hit.row.kind === "resume") {
        say(replies.resume);
        stay = STAY_FOUND;
      } else {
        say(
          hit.how === "typo"
            ? replies.guess(hit.row.name)
            : replies.found(hit.row.name),
        );
        stay = STAY_FOUND;
      }
      /* The list stays until Escape, a new word, or scrolling away. */
      if (!listed) rest = setTimeout(stop, stay);
    };

    /** Enter: open what the word found, or admit the word is unknown. */
    const enter = () => {
      if (!hit) {
        if (late) clearTimeout(late);
        late = null;
        say(replies.unknown);
        said.settled(text, false);
        return;
      }
      if (hit.row.kind === "help") {
        showList(true);
        said.settled(text, true);
        return;
      }
      /* The word has settled, and it goes out before the page starts to
         change. */
      said.settled(text, true);
      /* The page grows out of the cursor, which is the window already. */
      if (hit.row.href) growRef.current(hit.row.href, caret);
    };

    /**
     * True while the name is the word a key belongs to, which is while its own
     * screen is up. Past that the key is nobody's here, and the screen for
     * jumping to a page takes it: that screen reads this very test, so a key
     * is never heard twice and never by nobody.
     */
    const own = () => scrollY <= innerHeight * 0.3;

    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.isComposing || event.keyCode === 229) return;
      /* The screen for jumping to a page owns the keys while it is up. */
      if (taken(event)) return;
      if (!own()) return;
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
        if (!used && !listed) return;
        event.preventDefault();
        stop();
        return;
      }

      /* Tab hands Enter back to the focused link, and leaves the list up so
         it can be walked through. */
      if (k === "Tab") {
        if (!used) return;
        if (rest) clearTimeout(rest);
        if (late) clearTimeout(late);
        rest = null;
        late = null;
        used = false;
        hit = null;
        if (!listed) {
          say("");
          retype();
        }
        return;
      }

      /* A space is a letter inside a word, and the page's own key outside one. */
      const space = k === " ";
      if (space && !used) return;
      if (k === "Backspace" || space) event.preventDefault();
      else if (!TYPES.test(k)) return;

      if (auto) clearInterval(auto);
      /* A key in the first half second beats the opening effect to it. */
      if (opening) clearTimeout(opening);
      opening = null;
      if (rest) clearTimeout(rest);
      if (late) clearTimeout(late);
      rest = null;
      late = null;
      /* Any new word closes the list. */
      showList(false);
      if (k === "Backspace") {
        put(text.slice(0, -1));
      } else {
        if (!used || text === NAME) text = "";
        if (text.length < LIMIT) put(text + k);
      }
      used = true;
      /* A key landed: whatever settles after this is a new word. */
      said.again();
      read();
    };

    /* Scrolling away from the first screen puts the name back. */
    const onScroll = () => {
      if (listed && scrollY > innerHeight * 0.3) stop();
    };

    /* ---- Setup ---- */

    measure();
    addEventListener("resize", measure);
    addEventListener("keydown", onKey);
    const quiet = listens(own);
    addEventListener("scroll", onScroll, { passive: true });
    document.fonts?.ready.then(() => {
      if (live) measure();
    });

    if (!calm && scrollY < 50) {
      put("");
      opening = setTimeout(retype, 450);
    } else if (text !== NAME) {
      /* Opened part way down the page: the name is simply there. */
      put(NAME);
    }

    let raf = requestAnimationFrame(function frame(now: number) {
      show(now);
      raf = requestAnimationFrame(frame);
    });

    return () => {
      live = false;
      cancelAnimationFrame(raf);
      removeEventListener("resize", measure);
      removeEventListener("keydown", onKey);
      removeEventListener("scroll", onScroll);
      quiet();
      if (auto) clearInterval(auto);
      if (rest) clearTimeout(rest);
      if (late) clearTimeout(late);
      if (opening) clearTimeout(opening);
      for (const l of links) l.style.color = "";
      caret.style.background = "";
    };
  }, []);

  const [bench, edge, kestrel, krushiseva] = projects;

  return (
    <div className={styles.film} id={filmId} ref={filmRef}>
      <i id="top" style={{ top: 0 }} />
      {/* Where the Work link lands, so another page can link straight to it. */}
      <i id="work" style={{ top: `${WORK * 100}vh` }} />
      <div className={styles.pin} ref={pinRef}>
        <section className={`${styles.sc} ${styles.hero}`} ref={heroRef}>
          <div className={styles.word} role="img" aria-label={hero.word} ref={wordRef}>
            <span id="typed" ref={typedRef} suppressHydrationWarning>
              {hero.word}
            </span>
            <span className={styles.caret} ref={caretRef} />
          </div>
          <div className={styles.edge}>
            <h1>{hero.intro}</h1>
            {/* The line under the name, and the list of words laid over it.
                The list takes no room of its own, so showing it moves
                nothing. */}
            <div className={styles.aside} aria-live="polite">
              {/* The resting line, whatever the typing says in its place, and
                  the longest line of all, which is there but unseen and keeps
                  the room for every other. All three are laid in one cell, so
                  nothing moves when the line changes. */}
              <p className={styles.hint} ref={hintRef}>
                <span className={styles.room} aria-hidden="true">
                  {longest}
                </span>
                <span ref={restRef}>
                  <span className={styles.invite}>{replies.rest.invite}</span>{" "}
                  <span className="dim">{replies.rest.how}</span>
                </span>
                <span className="dim" ref={sayRef} />
              </p>
              <p className={styles.list} ref={listRef} hidden>
                <span className="dim">{wordListName}: </span>
                {wordList.map((way, i) => (
                  <span key={way.href}>
                    {i ? ", " : ""}
                    <Link href={way.href}>{way.label}</Link>
                  </span>
                ))}
              </p>
            </div>
            <p className={styles.now} ref={afterRef}>
              <Keep text={hero.status} />{" "}
              <Link className={styles.source} href={hero.about.href}>
                {hero.about.label}
              </Link>
            </p>
            {/* Under 800px the line that teaches the keyboard is hidden, so
                the way into the screen for jumping to a page is shown here
                instead. It is in the served HTML either way, so the name
                above is measured with it already in place. */}
            <p className={styles.way}>
              <JumpButton />
            </p>
          </div>
        </section>
        <div hidden dangerouslySetInnerHTML={{ __html: EARLY }} />

        <section
          className={`${styles.sc} ${styles.job} ${styles.threeRows}`}
          ref={setJob(0)}
        >
          <SceneWords project={bench} />
          <Bars slotRef={setSlot(0)} />
          <Cap caption={bench.scene.caption} />
        </section>

        <section
          className={`${styles.sc} ${styles.job} ${styles.twoRows}`}
          ref={setJob(1)}
        >
          <Lanes lanes={edge.scene.lanes} slotRef={setSlot(1)} />
          <SceneWords project={edge} />
        </section>

        <section
          className={`${styles.sc} ${styles.job} ${styles.threeRows}`}
          ref={setJob(2)}
        >
          <SceneWords project={kestrel} />
          <Cores slotRef={setSlot(2)} />
          <Cap caption={kestrel.scene.caption} />
        </section>

        <section
          className={`${styles.sc} ${styles.job} ${styles.threeRows}`}
          ref={setJob(3)}
        >
          <SceneWords project={krushiseva} />
          <Ledger ledger={krushiseva.scene.ledger} slotRef={setSlot(3)} />
          <Cap caption={krushiseva.scene.caption} />
        </section>

        <div className={styles.win} ref={winRef}>
          {projects.map((project, i) => (
            <div
              key={project.slug}
              className={[styles.card, project.colour === "blue" && styles.light]
                .filter(Boolean)
                .join(" ")}
              ref={setCard(i)}
            >
              <p>{project.kind}</p>
              <h2>{project.name}</h2>
            </div>
          ))}
        </div>
        <span className={styles.tag} ref={tagRef}>
          {edge.scene.lanes?.mine}
        </span>
      </div>
    </div>
  );
}

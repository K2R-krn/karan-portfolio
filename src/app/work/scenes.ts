import { work } from "@/content";
import type { SceneName } from "@/content";
import {
  DIM,
  INK,
  LOW,
  MID,
  bar,
  box,
  cap,
  clamp,
  dot,
  globe,
  io,
  line,
  mix,
  page,
  phone,
  poly,
  quadOf,
  rect,
  round,
  seg,
  small,
  spin,
  text,
} from "./paint";
import type { Pen, Pt, Quad } from "./paint";

/**
 * One drawing. It draws itself inside the pen's box and returns the four
 * corners the orange cursor takes, so the cursor is always a part of it.
 *
 * `t` is how far the step has been scrolled, 0 to 1; `now` is the frame's
 * time; `dt` is how long since the last frame.
 */
export type Scene = (p: Pen, t: number, now: number, dt: number) => Quad;

/** Every word in these drawings lives in the content, not here. */
const words = work.drawings;

/** The two ends of the page: the cursor is simply itself, where it stands. */
const caret: Scene = (p) => {
  const el = p.el.querySelector("[data-caret]");
  return el ? quadOf(el) : box(0, 0, 0, 0);
};

/** A phone, a browser and a server on one line: mobile, web, backend. */
const stack: Scene = (p) => {
  const s = p.s;
  const b = s.y + s.h * 0.78;
  const u = Math.min(s.w / 10, s.h * 0.09);
  const x = s.x + (s.w - u * 10) / 2;

  round(p, x, b - u * 4.1, u * 2, u * 4.1, u * 0.3, "#1b1b1a", MID);
  rect(p, x + u * 0.3, b - u * 3.3, u * 1.4, u * 1.1, MID);
  rect(p, x + u * 0.3, b - u * 1.9, u * 1.4, u * 0.2, MID);
  rect(p, x + u * 0.3, b - u * 1.5, u * 0.9, u * 0.2, MID);

  round(p, x + u * 2.5, b - u * 3.3, u * 4.6, u * 3.3, u * 0.16, LOW);
  rect(p, x + u * 2.5, b - u * 2.8, u * 4.6, 2, "#000");
  [0.3, 0.6, 0.9].forEach((k) =>
    dot(p, x + u * (2.5 + k), b - u * 3.05, u * 0.08, DIM),
  );
  rect(p, x + u * 2.8, b - u * 2.4, u * 1.2, u * 2.1, MID);
  rect(p, x + u * 4.3, b - u * 2.4, u * 2.5, u * 0.9, MID);
  rect(p, x + u * 4.3, b - u * 1.2, u * 2.5, u * 0.9, MID);

  [0, 1, 2, 3, 4].forEach((i) => {
    rect(p, x + u * 7.6, b - u * (5.1 - i * 1.03), u * 2.4, u * 0.93, i === 2 ? MID : LOW);
    dot(p, x + u * 7.9, b - u * (4.63 - i * 1.03), u * 0.1, INK);
  });

  const n = small(p);
  /* One label under each of the three. */
  [1, 4.8, 8.8].forEach((at, i) =>
    text(p, words.stack.labels[i], x + u * at, b + n * 2.4, n, DIM, "center"),
  );
  return box(x, b, u * 10, Math.max(5, u * 0.14));
};

/** A page in a phone, with the scanning line running down it. */
const scanner: Scene = (p, t, now) => {
  const ph = phone(p);
  const w = ph.w * 0.74;
  const h = w * 1.42;
  const x = ph.x + (ph.w - w) / 2;
  const y = ph.y + (ph.h - h) / 2;
  page(p, box(x, y, w, h));

  const g = ph.w * 0.06;
  const l = ph.w * 0.13;
  const corners: [number, number, number, number][] = [
    [x - g, y - g, 1, 1],
    [x + w + g, y - g, -1, 1],
    [x + w + g, y + h + g, -1, -1],
    [x - g, y + h + g, 1, -1],
  ];
  corners.forEach(([a, b, i, j]) =>
    line(p, [[a + l * i, b], [a, b], [a, b + l * j]], INK, 3),
  );

  const k = p.calm ? 0.5 : 0.5 - 0.5 * Math.cos(now / 900);
  cap(p, words.scanner.caption);
  return box(x - g * 2, y + h * k - 2, w + g * 4, Math.max(4, ph.h * 0.009));
};

/** A word being spelled out, with three bars of progress under it. */
const spelling: Scene = (p, t, now) => {
  const ph = phone(p);
  const word = words.spelling.word;
  const n = p.calm
    ? word.length
    : Math.min(word.length, Math.floor((now / 420) % 8));
  const s = ph.w * 0.27;

  /* Measured in the face it is about to be drawn in, so the cursor lands
     exactly after the last letter. */
  p.c.font = `500 ${s}px ${p.family}`;
  p.c.letterSpacing = -0.05 * s + "px";
  const x = ph.x + ph.w * 0.1;
  const y = ph.y + ph.h * 0.36;
  const cw = p.c.measureText(word.slice(0, n)).width;
  text(p, word.slice(0, n), x, y, s);

  [0.82, 0.55, 0.7].forEach((v, i) => {
    const yy = ph.y + ph.h * (0.54 + i * 0.105);
    rect(p, x, yy, ph.w * 0.8, ph.h * 0.05, "#2f2f2e");
    rect(
      p,
      x,
      yy,
      ph.w * 0.8 * v * io(p.calm ? 1 : seg(t, 0.02, 0.45)),
      ph.h * 0.05,
      DIM,
    );
  });
  cap(p, words.spelling.caption);
  return box(x + cw + s * 0.08, y - s * 0.8, s * 0.09, s * 0.98);
};

/** A map in a phone. The cursor is the last leg of the route. */
const route: Scene = (p, t, now) => {
  const ph = phone(p);
  const P = (u: number, v: number): Pt => [ph.x + u * ph.w, ph.y + v * ph.h];
  const c = p.c;

  c.save();
  c.beginPath();
  c.roundRect(ph.x, ph.y, ph.w, ph.h, ph.h * 0.05);
  c.clip();
  const roads: [Pt, Pt][] = [
    [[-0.1, 0.24], [1.1, 0.16]],
    [[-0.1, 0.5], [1.1, 0.42]],
    [[-0.1, 0.76], [1.1, 0.68]],
    [[0.22, -0.1], [0.3, 1.1]],
    [[0.68, -0.1], [0.76, 1.1]],
  ];
  roads.forEach((l) =>
    line(p, l.map((q) => P(q[0], q[1])), "#383836", ph.w * 0.075),
  );
  c.restore();

  const R: Pt[] = (
    [
      [0.285, 0.9],
      [0.27, 0.742],
      [0.725, 0.703],
      [0.7, 0.447],
    ] as [number, number][]
  ).map((q) => P(q[0], q[1]));
  const D = P(0.68, 0.19);
  line(p, R, INK, ph.w * 0.032);

  /* Someone walking the route, over and over. */
  const k = p.calm ? 1 : (now / 3200) % 1.25;
  const all = [...R, D];
  const L = all
    .slice(1)
    .map((q, i) => Math.hypot(q[0] - all[i][0], q[1] - all[i][1]));
  const T = L.reduce((a, b) => a + b);
  let left = Math.min(1, k) * T;
  let i = 0;
  while (i < 3 && left > L[i]) left -= L[i++];
  const f = clamp(left / L[i]);
  const me: Pt = [
    mix(all[i][0], all[i + 1][0], f),
    mix(all[i][1], all[i + 1][1], f),
  ];

  poly(
    p,
    [
      [D[0] - ph.w * 0.09, D[1]],
      [D[0] - ph.w * 0.09, D[1] - ph.w * 0.12],
      [D[0], D[1] - ph.w * 0.21],
      [D[0] + ph.w * 0.09, D[1] - ph.w * 0.12],
      [D[0] + ph.w * 0.09, D[1]],
    ],
    INK,
  );
  p.over = () => {
    dot(p, me[0], me[1], ph.w * 0.055, "#000");
    dot(p, me[0], me[1], ph.w * 0.038, INK);
  };
  cap(p, words.route.caption);
  return bar(R[3], D, ph.w * 0.05);
};

/** A turning ball of points. The cursor is the engine's hand. */
const mood: Scene = (p, t, now) => {
  const ph = phone(p);
  const x = ph.x + ph.w / 2;
  const y = ph.y + ph.h * 0.46;
  const a = p.calm ? 1 : now / 1500;
  globe(p, x, y, ph.w * 0.36, a);
  [0, 1, 2].forEach((i) =>
    dot(p, x + (i - 1) * ph.w * 0.08, ph.y + ph.h * 0.86, ph.w * 0.014, i === 1 ? INK : MID),
  );
  cap(p, words.mood.caption);
  return spin(x, y, ph.w * 0.3, ph.w * 0.05, a * 1.2);
};

/** Three columns of cards. The cursor is the card moving across them. */
const board: Scene = (p, t) => {
  const s = p.s;
  const g = s.w * 0.025;
  const w = (s.w - g * 2) / 3;
  const h = Math.min(s.h * 0.13, 86);
  const y = s.y + s.h * 0.12;
  const n = small(p) + 2;
  const k = p.calm ? 2 : io(seg(t, 0.08, 0.3)) + io(seg(t, 0.4, 0.62));
  const gap = h * 0.16;
  const many = [4, 2, 3];

  words.board.columns.forEach((label, i) => {
    const x = s.x + i * (w + g);
    text(p, label, x, y, n, INK);
    rect(p, x, y + n * 0.8, w, 2, MID);
    for (let j = 0; j < many[i]; j++) {
      const yy = y + n * 1.8 + (j + 1) * (h + gap);
      if (yy + h > s.y + s.h) break;
      rect(p, x, yy, w, h, LOW);
      rect(p, x + w * 0.08, yy + h * 0.26, w * (0.4 + 0.13 * ((i + j * 2) % 4)), h * 0.12, MID);
      rect(p, x + w * 0.08, yy + h * 0.56, w * 0.3, h * 0.12, MID);
    }
  });
  cap(p, words.board.caption);
  return box(s.x + k * (w + g), y + n * 1.8, w, h);
};

/** Two bars, before and after. The cursor is the shorter one. */
const faster: Scene = (p, t) => {
  const s = p.s;
  const k = p.calm ? 1 : io(seg(t, 0.05, 0.42));
  const h = s.h * 0.2;
  const y = s.y + s.h * 0.34;
  const n = small(p);
  text(p, words.faster.figure, s.x, s.y + s.h * 0.24, Math.min(s.w * 0.25, s.h * 0.28));
  text(p, words.faster.before, s.x, y + n * 0.9, n, DIM);
  rect(p, s.x, y + n * 1.6, s.w, h, LOW);
  text(p, words.faster.after, s.x, y + n * 3.6 + h, n, DIM);
  cap(p, words.faster.caption);
  return box(s.x, y + n * 4.3 + h, s.w * mix(1, 0.65, k), h);
};

/** Six names either side of one line. The cursor is the line. */
const between: Scene = (p, t, now) => {
  const s = p.s;
  const x = s.x + s.w * 0.5;
  const y = s.y + s.h * 0.5;
  const h = s.h * 0.62;
  const n = p.wide ? Math.min(30, s.w * 0.042) : 15;
  const at = [-0.3, 0, 0.3];
  const names = [...words.between.left, ...words.between.right];

  names.forEach((label, i) => {
    const d = i < 3 ? -1 : 1;
    const v = at[i % 3];
    const yy = y + v * h * 1.25;
    line(p, [[x, y + v * h], [x + d * s.w * 0.2, yy]], MID, 2);
    const k = p.calm ? 0.6 : (now / 2400 + i * 0.29) % 1;
    const q = i % 2 ? k : 1 - k;
    dot(p, x + d * s.w * 0.2 * q, mix(y + v * h, yy, q), p.wide ? 5 : 3.5, INK);
    text(p, label, x + d * s.w * 0.225, yy + n * 0.33, n, INK, d < 0 ? "right" : "left");
  });
  return box(x - s.w * 0.012, y - h / 2, s.w * 0.024, h);
};

/**
 * Three edges of the page are found; the cursor becomes the fourth, and
 * then the page straightens out under it.
 */
const edge: Scene = (p, t) => {
  const s = p.s;
  const h = Math.min(s.h * 0.92, s.w * 1.25);
  const w = h / 1.42;
  const cx = s.x + s.w / 2;
  const y = s.y + (s.h - h) / 2;
  const B = box(cx - w / 2, y, w, h);
  const A: Quad = [
    [cx - w * 0.36, y + h * 0.27],
    [cx + w * 0.3, y + h * 0.2],
    [cx + w * 0.74, y + h * 0.9],
    [cx - w * 0.66, y + h * 0.99],
  ];
  /* e grows the missing edge; k then straightens the page. */
  const k = p.calm ? 1 : io(seg(t, 0.42, 0.66));
  const e = p.calm ? 1 : io(seg(t, 0.12, 0.34));
  const z = p.wide ? 1 : 0.9;
  const q = A.map(
    (v, i): Pt => [mix(v[0], B[i][0], k), mix(v[1], B[i][1], k)],
  ) as Quad;
  q.forEach((v) => (v[0] = cx + (v[0] - cx) * z));
  page(p, q);

  /* The far edge is too faint to see until it has been worked out. */
  if (k < 1) {
    const f = p.c.createLinearGradient(0, q[1][1], 0, q[1][1] + h * 0.3);
    f.addColorStop(0, `rgba(0,0,0,${0.96 * (1 - e)})`);
    f.addColorStop(1, "rgba(0,0,0,0)");
    p.c.fillStyle = f;
    p.c.fillRect(s.x, q[1][1] - 20, s.w, h * 0.3 + 20);
  }

  const th = Math.max(4, h * 0.012);
  /* Left, foot and right: the top edge is the cursor's. */
  line(p, [q[0], q[3], q[2], q[1]], INK, th);
  cap(
    p,
    k > 0.5
      ? words.edge.straight
      : e > 0.5
        ? words.edge.worked
        : words.edge.missing,
  );

  const g = Math.max(0.04, e);
  const mid: Pt = [mix(q[0][0], q[1][0], 0.5), mix(q[0][1], q[1][1], 0.5)];
  return bar(
    [mix(mid[0], q[0][0], g), mix(mid[1], q[0][1], g)],
    [mix(mid[0], q[1][0], g), mix(mid[1], q[1][1], g)],
    th * 1.9,
  );
};

/** The phone turns a quarter, and the engine inside it runs again. */
const frozen: Scene = (p, t, now, dt) => {
  const s = p.s;
  const k = p.calm ? 1 : io(seg(t, 0.2, 0.42));
  const x = s.x + s.w / 2;
  const y = s.y + s.h / 2;
  const a = (k * Math.PI) / 2;
  if (k > 0.95 && !p.calm) p.spun += dt / 1500;

  const z = mix(1, Math.min(1, s.w / (Math.min(s.h, s.w * 1.7) * 1.02)), k);
  const c = p.c;
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(z, z);
  c.translate(-x, -y);
  const ph = phone(p);
  c.restore();

  globe(p, x, y, ph.w * 0.36 * z, 1 + p.spun);
  cap(p, k > 0.95 ? words.frozen.running : words.frozen.stuck);
  return spin(x, y, ph.w * 0.3 * z, ph.w * 0.05 * z, 1.2 + p.spun * 1.2);
};

/** Five columns that even out into one place. The cursor is the floor. */
const parts: Scene = (p, t) => {
  const s = p.s;
  const H = [0.62, 0.8, 0.54, 0.7, 0.92];
  const shade = ["#262625", "#3a3a38", "#565652", "#3a3a38", "#262625"];
  const k = p.calm ? 1 : io(seg(t, 0.06, 0.42));
  const n = p.wide ? Math.min(17, s.w * 0.028) : 11.5;
  const b = s.y + s.h * 0.86;
  const g = mix(s.w * 0.05, 0, k);
  const w = (s.w - s.w * 0.05 * 4) / 5 + mix(0, s.w * 0.04, k);
  const x0 = s.x + (s.w - w * 5 - g * 4) / 2;

  words.parts.names.forEach((label, i) => {
    const h = s.h * 0.8 * mix(H[i], 0.8, k) * (p.calm ? 1 : mix(0.75, 1, k));
    const x = x0 + i * (w + g);
    rect(p, x, b - h, w, h, shade[i]);
    text(p, label, x + w / 2, b - h + n * 2, n, INK, "center");
  });
  cap(p, words.parts.caption);
  return box(x0, b, w * 5 + g * 4, Math.max(6, s.h * 0.022));
};

/** Nine charts, three roles. The cursor is one bar only one role can see. */
const charts: Scene = (p, t, now) => {
  const s = p.s;
  const see = [[0, 1, 2, 3, 4, 5, 6, 7, 8], [0, 4, 5], [2, 3, 7]];
  const n = small(p) + 2;
  const cw = s.w / 3;
  let who = p.calm ? 0 : Math.floor(now / 2100) % 3;
  if (p.wide && p.mouse && p.mouse[0] > s.x && p.mouse[0] < s.x + s.w)
    who = clamp(Math.floor((p.mouse[0] - s.x) / cw), 0, 2);

  words.charts.roles.forEach((label, i) => {
    text(p, label, s.x + i * cw, s.y + n * 1.2, n * 1.3, i === who ? INK : "#7d7d79");
    if (i === who) rect(p, s.x + i * cw, s.y + n * 2, cw - 12, 2, INK);
  });

  const g = s.w * 0.02;
  const y = s.y + n * 3.4;
  const w = (s.w - g * 2) / 3;
  const h = (s.h - n * 3.4 - g * 2) / 3;
  let q: Quad | null = null;

  for (let i = 0; i < 9; i++) {
    const x = s.x + (i % 3) * (w + g);
    const yy = y + Math.floor(i / 3) * (h + g);
    const on = see[who].includes(i);
    const col = on ? DIM : "#1f1f1e";
    const first = i === see[who][0];
    rect(p, x, yy, w, h, on ? LOW : "#0e0e0e");
    const b = yy + h * 0.84;
    const X = x + w * 0.12;
    const Q = w * 0.76;

    if (i % 3 === 1) {
      line(
        p,
        [0.7, 0.45, 0.55, 0.25, 0.35, 0.1].map(
          (v, j): Pt => [X + (Q * j) / 5, b - h * 0.62 * (1 - v)],
        ),
        col,
        3,
      );
    } else if (i % 3 === 2 && !first) {
      p.c.beginPath();
      p.c.arc(x + w / 2, yy + h / 2, Math.min(w, h) * 0.27, -1.5, 3.2);
      p.c.strokeStyle = col;
      p.c.lineWidth = Math.min(w, h) * 0.13;
      p.c.stroke();
    } else {
      const V = [0.4, 0.62, 0.5, 0.95, 0.7];
      for (let j = 0; j < V.length; j++) {
        const B = box(X + (Q * j) / 5, b - h * 0.66 * V[j], (Q / 5) * 0.7, h * 0.66 * V[j]);
        if (first && j === 3) q = B;
        else poly(p, B, col);
      }
    }
  }
  cap(p, p.wide ? words.charts.caption : words.charts.captionNarrow);
  return q ?? box(s.x, s.y, 0, 0);
};

/** Every drawing, by name. A step says which one belongs to it. */
export const scenes: Record<SceneName, Scene> = {
  caret,
  stack,
  scanner,
  spelling,
  route,
  mood,
  board,
  faster,
  between,
  edge,
  frozen,
  parts,
  charts,
};

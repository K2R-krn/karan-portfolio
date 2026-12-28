"use client";

import Stage from "@/components/stage/Stage";
import type { StageOptions } from "@/components/stage/paint";
import { scenes } from "./scenes";

/**
 * What this page asks of the stage. Every one of these is left out by
 * /work and /research, which move exactly as they did before.
 */
const options: StageOptions = {
  /* The first four steps are one photo, taken apart: the cursor crosses
     it, and there is nothing to fade between them. */
  shared: ["photo", "pixels", "numbers", "bits"],
  /* The two ends of this page are the photo as well, so on a phone the
     drawing and its panel stay where they are taken away elsewhere. */
  ends: true,
  /* A little lower than elsewhere: the photo starts under the bar. */
  top: 72,
  /* The photo is the first step, and it holds the top of the page. */
  holdFirst: true,
  /* A photo wants every screen pixel a phone has, and a box that lands
     on whole ones. */
  dense: 3,
  whole: true,
  /* The years are written over their bars while the step comes in. */
  overFade: true,
};

/**
 * The stage, with this page's own drawings. Functions cannot be handed
 * from a server page to a client component, so the page's drawings are
 * picked up here, on the browser's side of the line.
 */
export default function AboutStage() {
  return <Stage scenes={scenes} options={options} />;
}

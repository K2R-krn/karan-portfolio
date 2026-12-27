"use client";

import Stage from "@/components/stage/Stage";
import { scenes } from "./scenes";

/**
 * The stage, with this page's own drawings. Functions cannot be handed from
 * a server page to a client component, so the page's drawings are picked up
 * here, on the browser's side of the line.
 */
export default function ResearchStage() {
  return <Stage scenes={scenes} />;
}

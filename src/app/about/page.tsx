import type { Metadata } from "next";
import Bar from "@/components/Bar";
import { Parts } from "@/components/stage/Parts";
import { about, fullName } from "@/content";
import { pageMeta } from "@/lib/meta";
import stage from "@/components/stage/stage.module.css";
import styles from "./page.module.css";
import AboutStage from "./AboutStage";

export const metadata: Metadata = pageMeta({
  title: `${about.heading} \u2014 ${fullName}`,
  description: about.description,
  path: "/about",
});

/**
 * The about page: a photo, and eight steps. Every word is served as plain
 * HTML and reads in order without the canvas, and so does the photo. The
 * canvas carries the one orange cursor from the heading across the photo,
 * which it takes apart into pixels, numbers and bits, then through the
 * years, the crowd and the ridge, and back to being a text cursor after
 * the last line.
 */
export default function AboutPage() {
  return (
    <div className={`${stage.page} ${styles.page}`}>
      {/* First, so the stage can take the page root from its own parent. */}
      <AboutStage />
      <Bar fixed />
      <Parts parts={about.parts} />
    </div>
  );
}

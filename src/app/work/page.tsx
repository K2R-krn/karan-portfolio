import type { Metadata } from "next";
import Bar from "@/components/Bar";
import { Parts } from "@/components/stage/Parts";
import { fullName, work } from "@/content";
import { pageMeta } from "@/lib/meta";
import stage from "@/components/stage/stage.module.css";
import styles from "./page.module.css";
import WorkStage from "./WorkStage";

export const metadata: Metadata = pageMeta({
  title: `${work.heading} \u2014 ${fullName}`,
  description: work.description,
  path: "/work",
});

/**
 * The work page: three jobs, one step at a time. Every word is served as
 * plain HTML and reads in order without the canvas; the canvas only carries
 * the one orange cursor from the heading, through a drawing for each step,
 * and back to being a text cursor at the end.
 */
export default function WorkPage() {
  return (
    <div className={`${stage.page} ${styles.page}`}>
      {/* First, so the stage can take the page root from its own parent. */}
      <WorkStage />
      <Bar fixed />
      <Parts parts={work.parts} />
    </div>
  );
}

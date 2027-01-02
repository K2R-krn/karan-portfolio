import type { Metadata } from "next";
import Bar from "@/components/Bar";
import { Parts } from "@/components/stage/Parts";
import { fullName, research } from "@/content";
import { pageMeta } from "@/lib/meta";
import stage from "@/components/stage/stage.module.css";
import styles from "./page.module.css";
import ResearchStage from "./ResearchStage";

export const metadata: Metadata = pageMeta({
  title: `${research.heading} \u2014 ${fullName}`,
  description: research.description,
  path: "/research",
});

/**
 * The research page: one paper, one step at a time. Every word is served as
 * plain HTML and reads in order without the canvas; the canvas only carries
 * the one orange cursor from the heading, through a drawing for each step,
 * and back to being a text cursor after the link to the paper.
 */
export default function ResearchPage() {
  return (
    <div className={`${stage.page} ${styles.page}`}>
      {/* First, so the stage can take the page root from its own parent. */}
      <ResearchStage />
      <Bar fixed />
      <Parts parts={research.parts} />
    </div>
  );
}

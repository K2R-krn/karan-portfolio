import Link from "next/link";
import { allProjects } from "@/content";
import styles from "./layout.module.css";

/**
 * Every project page ends with the way back to the list, in both Simple and
 * In depth: it lives here, so there is one of it.
 */
export default function ProjectLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      {children}
      <p className={styles.end}>
        <Link href={allProjects.href}>{allProjects.label}</Link>
      </p>
    </>
  );
}

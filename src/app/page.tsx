import type { Metadata } from "next";
import Menu from "@/components/Menu";
import Film from "@/components/Film";
import Before from "@/components/Before";
import Contact from "@/components/Contact";
import { fullName, hero } from "@/content";
import { pageMeta } from "@/lib/meta";

/* The first screen says the name and then the one line under it, so the
   tab and a shared link say the same two things. */
export const metadata: Metadata = pageMeta({
  title: `${fullName}, software engineer`,
  description: hero.intro,
  path: "/",
});

export default function Home() {
  return (
    <>
      <Menu />
      <Film />
      <Before />
      <Contact />
    </>
  );
}

import type { Metadata } from "next";
import Bar from "@/components/Bar";
import Keep from "@/components/Keep";
import Mail, { mailId } from "@/components/Mail";
import { contact, contactPage, fullName } from "@/content";
import { pageMeta } from "@/lib/meta";
import CopyEmail from "./CopyEmail";
import styles from "./page.module.css";

export const metadata: Metadata = pageMeta({
  title: `${contactPage.name} \u2014 ${fullName}`,
  description: contactPage.description,
  path: "/contact",
});

/**
 * One black screen: what this page is for, the big email, and three ways to
 * take it away. The big email is the home page's own, shared, so the two
 * screens cannot drift apart. Only the copy button runs in the browser;
 * everything else here is plain HTML.
 */
export default function ContactPage() {
  return (
    <div className={styles.page}>
      <Bar />

      <main className={styles.main}>
        <div className={styles.top}>
          <h1 className="say">{contactPage.heading}</h1>
          <p>
            <Keep text={contactPage.lead} />
          </p>
          <p className="dim">{contactPage.city}</p>
        </div>

        <Mail email={contact.email} id={mailId} />

        <ul className={styles.links}>
          <li>
            <CopyEmail />
          </li>
          {contact.links.map((link) => (
            <li key={link.href}>
              <a href={link.href}>{link.label}</a>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

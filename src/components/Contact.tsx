import { contact } from "@/content";
import Mail from "./Mail";
import styles from "./Contact.module.css";

/** The last screen: the big email, then GitHub and LinkedIn. */
export default function Contact() {
  return (
    <section className={styles.hello} id="hello">
      <p className="say">
        {contact.heading.map((line, i) => (
          <span key={line}>
            {i > 0 && <br />}
            {line}
          </span>
        ))}
      </p>
      <Mail email={contact.email} />
      <ul>
        {contact.links.map((link) => (
          <li key={link.href}>
            <a href={link.href}>{link.label}</a>
          </li>
        ))}
      </ul>
    </section>
  );
}

import styles from "./Mail.module.css";

/**
 * The id the big email carries where something else on the page has to
 * reach it. The contact page's copy button selects it by this when the
 * browser will not copy for it.
 */
export const mailId = "email";

/**
 * The big email: a mailto link with the blinking orange cursor after it.
 * The home page's last screen and /contact show this same one, so there is
 * only one size and one look to keep.
 */
export default function Mail({ email, id }: { email: string; id?: string }) {
  return (
    <a className={styles.mail} id={id} href={`mailto:${email}`}>
      {email}
    </a>
  );
}

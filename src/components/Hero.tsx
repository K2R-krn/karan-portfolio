import { hero } from "@/content";
import HeroWord from "./HeroWord";
import styles from "./Hero.module.css";

/** The first screen. The typing hint arrives with the typing, in part B. */
export default function Hero() {
  return (
    <section className={styles.hero} id="top">
      <HeroWord word={hero.word} />
      <div className={styles.edge}>
        <h1>{hero.intro}</h1>
        <p>{hero.status}</p>
      </div>
    </section>
  );
}

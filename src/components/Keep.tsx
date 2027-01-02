/**
 * A hyphenated word, as a whole: one or more hyphens with letters on both
 * sides of each. Numbers are left out, so an ISBN or a telephone number can
 * still break where it has to.
 */
const HYPHENATED = /(\p{L}+(?:-\p{L}+)+)/u;

/**
 * Visible text, with every hyphenated word held on one line. Only the
 * wrapping changes: the words and their ordinary hyphens are the content's
 * own, and a screen reader hears the text unchanged.
 */
export default function Keep({ text }: { text: string }) {
  return (
    <>
      {text
        .split(HYPHENATED)
        .map((part, i) =>
          i % 2 ? (
            <span key={i} className="keep">
              {part}
            </span>
          ) : (
            part
          ),
        )}
    </>
  );
}

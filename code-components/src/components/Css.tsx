/**
 * A component's own static stylesheet.
 *
 * React escapes `>` and `'` in text children, but browsers read `<style>` as
 * raw text, so prerendered `<style>{css}</style>` arrives as `.flex &gt; *`.
 * The rule is dead until hydration, and hydration then fails with React errors
 * #425/#422 and re-renders the block. Raw HTML keeps server and client equal.
 * Only pass CSS constants from this repo, never prop values.
 */
export function Css({ css }: { css: string }) {
  return <style dangerouslySetInnerHTML={{ __html: css }} />;
}

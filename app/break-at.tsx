// Long handles like "figandolivekitchendartington@gmail.com" can be wider than a phone column. This lets the
// line break only before the "@" (copying the text is unaffected) instead of splitting a word mid-way.
export function BreakAt({ text, at = "@" }: { text: string; at?: string }) {
  const i = text.indexOf(at);
  if (i <= 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <wbr />
      {text.slice(i)}
    </>
  );
}

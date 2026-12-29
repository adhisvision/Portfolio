/* The screens live in frames, so the page itself holds the same words in short for search engines: what is on it, and the ways on. */
export default function Words({ h, children }: { h: string; children: React.ReactNode }) {
  return (
    <div className="words" aria-hidden="true">
      <h1>{h}</h1>
      <p>{children}</p>
      {[['home', 'Home'], ['portfolio', 'Portfolio'], ['about', 'About'], ['contacts', 'Contacts']].map(([k, t]) => <a key={k} href={`/${k}/`} tabIndex={-1}>{t}</a>)}
    </div>
  )
}

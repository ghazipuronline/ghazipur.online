/** Tiny, safe text renderer for CMS content: "## Heading", "- bullet", blank line = new paragraph. No raw HTML. */
export default function RichText({ text }: { text: string }) {
  const blocks = text.replace(/\r/g, "").split(/\n{2,}/);
  return (
    <div className="space-y-4 leading-relaxed text-ink/90">
      {blocks.map((b, i) => {
        const lines = b.split("\n").filter(Boolean);
        if (lines.every((l) => l.startsWith("- "))) return <ul key={i} className="list-disc space-y-1.5 pl-5">{lines.map((l, j) => <li key={j}>{l.slice(2)}</li>)}</ul>;
        if (lines[0]?.startsWith("## ")) {
          const rest = lines.slice(1);
          return (
            <div key={i}>
              <h2 className="mt-4 text-xl font-extrabold text-ink sm:text-2xl">{lines[0].slice(3)}</h2>
              {rest.length > 0 && (rest.every((l) => l.startsWith("- ")) ? <ul className="mt-2 list-disc space-y-1.5 pl-5">{rest.map((l, j) => <li key={j}>{l.slice(2)}</li>)}</ul> : <p className="mt-2 whitespace-pre-line">{rest.join("\n")}</p>)}
            </div>
          );
        }
        return <p key={i} className="whitespace-pre-line">{b}</p>;
      })}
    </div>
  );
}

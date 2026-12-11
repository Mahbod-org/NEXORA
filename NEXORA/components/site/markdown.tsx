/**
 * Minimal markdown renderer for stored content: paragraphs, `## `/`### `
 * headings, `- ` bullet lists and inline `code` spans. Deliberately tiny -
 * the admin content is trusted input written by the site owner.
 */
export function Markdown({ text, className }: { text: string; className?: string }) {
  const blocks = text.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);

  return (
    <div className={`prose-nexora ${className ?? ''}`}>
      {blocks.map((block, index) => {
        if (block.startsWith('### ')) {
          return <h3 key={index}>{inline(block.slice(4))}</h3>;
        }
        if (block.startsWith('## ')) {
          return <h2 key={index}>{inline(block.slice(3))}</h2>;
        }
        const lines = block.split('\n').map((l) => l.trim());
        if (lines.every((l) => l.startsWith('- '))) {
          return (
            <ul key={index}>
              {lines.map((l, i) => (
                <li key={i}>{inline(l.slice(2))}</li>
              ))}
            </ul>
          );
        }
        return <p key={index}>{inline(block)}</p>;
      })}
    </div>
  );
}

/** Inline `code` spans + **bold** handling within a single line. */
function inline(line: string): React.ReactNode[] {
  const parts = line.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).filter(Boolean);
  return parts.map((part, index) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={index}>{part.slice(1, -1)}</code>;
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    return <span key={index}>{part}</span>;
  });
}

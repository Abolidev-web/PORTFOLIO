import { Fragment } from "react";

function InlineText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) =>
    part.startsWith("**") && part.endsWith("**") ? <strong key={index}>{part.slice(2, -2)}</strong> : <Fragment key={index}>{part}</Fragment>,
  );
}

/** Safe, deliberately small Markdown subset: no raw HTML or dangerouslySetInnerHTML. */
export function ArticleBody({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: Array<{ type: "h2" | "h3" | "p" | "ul"; text?: string; items?: string[] }> = [];

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("### ")) blocks.push({ type: "h3", text: line.slice(4) });
    else if (line.startsWith("## ")) blocks.push({ type: "h2", text: line.slice(3) });
    else if (/^[-*]\s+/.test(line)) {
      const item = line.replace(/^[-*]\s+/, "");
      const last = blocks[blocks.length - 1];
      if (last?.type === "ul") last.items!.push(item);
      else blocks.push({ type: "ul", items: [item] });
    } else {
      blocks.push({ type: "p", text: line });
    }
  }

  return (
    <div className="article-prose">
      {blocks.map((block, index) => {
        if (block.type === "h2") return <h2 key={index}><InlineText text={block.text!} /></h2>;
        if (block.type === "h3") return <h3 key={index}><InlineText text={block.text!} /></h3>;
        if (block.type === "ul") {
          return (
            <ul key={index}>
              {block.items!.map((item, itemIndex) => <li key={itemIndex}><InlineText text={item} /></li>)}
            </ul>
          );
        }
        return <p key={index}><InlineText text={block.text!} /></p>;
      })}
    </div>
  );
}

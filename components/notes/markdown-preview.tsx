import React from "react";

function renderInline(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith("**") && token.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("`") && token.endsWith("`")) {
      return (
        <code
          key={idx}
          className="break-all rounded bg-stone-100 px-1.5 py-0.5 font-mono text-[0.85em] text-blue-800"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    if (token.startsWith("*") && token.endsWith("*")) {
      return (
        <em key={idx} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

export function MarkdownPreview({ content }: { content: string }) {
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let listItems: { ordered: boolean; text: string }[] = [];

  const flushList = (keyPrefix: string) => {
    if (listItems.length === 0) return;
    const isOrdered = listItems[0].ordered;
    const ListTag = isOrdered ? "ol" : "ul";
    elements.push(
      <ListTag
        key={`${keyPrefix}-list`}
        className={`my-3 space-y-1.5 pl-5 text-sm leading-relaxed text-stone-700 ${
          isOrdered ? "list-decimal" : "list-disc"
        }`}
      >
        {listItems.map((item, idx) => (
          <li key={idx}>{renderInline(item.text)}</li>
        ))}
      </ListTag>
    );
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`empty-${idx}`);
      return;
    }

    if (line.startsWith("## ")) {
      flushList(`h2-${idx}`);
      elements.push(
        <h3
          key={`h2-${idx}`}
          className="mt-6 border-b border-stone-100 pb-1.5 text-base font-bold text-slate-900 first:mt-0"
        >
          {renderInline(line.slice(3))}
        </h3>
      );
      return;
    }

    if (line.startsWith("# ")) {
      flushList(`h1-${idx}`);
      elements.push(
        <h2
          key={`h1-${idx}`}
          className="mt-6 text-lg font-bold text-slate-900 first:mt-0"
        >
          {renderInline(line.slice(2))}
        </h2>
      );
      return;
    }

    if (line.startsWith("- ") || line.startsWith("* ")) {
      if (listItems.length > 0 && listItems[0].ordered) {
        flushList(`ul-switch-${idx}`);
      }
      listItems.push({ ordered: false, text: line.slice(2) });
      return;
    }

    const orderedMatch = line.match(/^\d+\.\s+(.*)$/);
    if (orderedMatch) {
      if (listItems.length > 0 && !listItems[0].ordered) {
        flushList(`ol-switch-${idx}`);
      }
      listItems.push({ ordered: true, text: orderedMatch[1] });
      return;
    }

    flushList(`p-${idx}`);
    elements.push(
      <p key={`p-${idx}`} className="my-2.5 text-sm leading-relaxed text-stone-700">
        {renderInline(line)}
      </p>
    );
  });

  flushList("end");

  return <div className="min-w-0 break-words">{elements}</div>;
}

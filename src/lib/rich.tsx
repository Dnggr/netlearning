import type { ReactNode } from "react";

// The small markup every lesson string may use: **double stars** for a key term and
// `backticks` for something you would type. `term` lets a caller draw a key term its own way.
export function rich(text: string, term?: (name: string, key: number) => ReactNode): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, i) => {
    if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) {
      const name = part.slice(2, -2);
      return term?.(name, i) ?? <strong key={i}>{name}</strong>;
    }
    if (part.length > 2 && part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={i} className="code">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

// The same text with the markup taken out, for search and page descriptions.
export const plainText = (text: string) => text.replace(/\*\*|`/g, "");

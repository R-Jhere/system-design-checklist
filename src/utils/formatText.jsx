import React from "react";
import CodeBlock from "../components/common/CodeBlock.jsx";

function renderInline(text, keyPrefix = "in") {
  if (!text) return null;
  const tokens = String(text).split(
    /(`[^`]+`|\*\*(?:`[^`]+`|[^*\n]|\*(?!\*))+?\*\*|\*(?!\s)(?:`[^`]+`|[^*\n])+?(?<!\s)\*)/g
  );
  return tokens.map((token, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (token.startsWith("`") && token.endsWith("`") && token.length > 2) {
      return <code className="inline-code" key={key}>{token.slice(1, -1)}</code>;
    }
    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      return <strong key={key}>{renderInline(token.slice(2, -2), key)}</strong>;
    }
    if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
      return <em key={key}>{renderInline(token.slice(1, -1), key)}</em>;
    }
    return <React.Fragment key={key}>{token}</React.Fragment>;
  });
}

export function InlineText({ text }) {
  if (!text) return null;
  return <>{renderInline(text)}</>;
}

function renderProseBlocks(prose, keyPrefix) {
  const blocks = prose.split(/\n\n+/);
  return blocks.map((block, bIdx) => {
    const lines = block.split("\n").map((l) => l.trimEnd()).filter(Boolean);
    if (lines.length === 0) return null;

    const isBulletList = lines.every((l) => /^[-*]\s+/.test(l.trim()));
    const isNumberedList = lines.length > 1 && lines.every((l) => /^\d+\.\s+/.test(l.trim()));

    if (isBulletList) {
      return (
        <ul className="lesson-list" key={`${keyPrefix}-ul-${bIdx}`}>
          {lines.map((line, lIdx) => (
            <li key={lIdx}>{renderInline(line.trim().replace(/^[-*]\s+/, ""), `${keyPrefix}-ul-${bIdx}-${lIdx}`)}</li>
          ))}
        </ul>
      );
    }

    if (isNumberedList) {
      return (
        <ol className="lesson-list ordered" key={`${keyPrefix}-ol-${bIdx}`}>
          {lines.map((line, lIdx) => (
            <li key={lIdx}>{renderInline(line.trim().replace(/^\d+\.\s+/, ""), `${keyPrefix}-ol-${bIdx}-${lIdx}`)}</li>
          ))}
        </ol>
      );
    }

    return (
      <div className="formatted-block" key={`${keyPrefix}-p-${bIdx}`}>
        {lines.map((line, lIdx) => (
          <p key={lIdx}>{renderInline(line, `${keyPrefix}-p-${bIdx}-${lIdx}`)}</p>
        ))}
      </div>
    );
  });
}

export function FormattedText({ text }) {
  if (!text) return null;

  const segments = text.split(/(```[a-zA-Z0-9_-]*\n[\s\S]*?```)/g);

  return (
    <div className="formatted-text">
      {segments.map((segment, idx) => {
        const fenceMatch = segment.match(/^```([a-zA-Z0-9_-]*)\n([\s\S]*?)```$/);
        if (fenceMatch) {
          const lang = fenceMatch[1] || "code";
          const code = fenceMatch[2];
          return <CodeBlock key={`code-${idx}`} language={lang} code={code} />;
        }
        return <React.Fragment key={`seg-${idx}`}>{renderProseBlocks(segment, `seg-${idx}`)}</React.Fragment>;
      })}
    </div>
  );
}

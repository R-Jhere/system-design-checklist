import React, { useMemo, useState } from "react";
import { Info } from "lucide-react";
import CodeBlock from "./CodeBlock.jsx";
import { InlineText } from "../../utils/formatText.jsx";

const LANG_ORDER = [
  { key: "c", label: "C" },
  { key: "cpp", label: "C++" },
  { key: "python", label: "Python" }
];

export default function MultiLangCodeBlock({
  title,
  description,
  languages = {},
  languageNote = "",
  variant = "default"
}) {
  const available = useMemo(
    () => LANG_ORDER.filter((item) => Boolean(languages[item.key]?.code)),
    [languages]
  );

  const [activeLang, setActiveLang] = useState(() => available[0]?.key || "python");

  if (available.length === 0) return null;

  const currentKey = available.some((item) => item.key === activeLang) ? activeLang : available[0].key;
  const current = languages[currentKey];
  const currentLabel = LANG_ORDER.find((item) => item.key === currentKey)?.label || currentKey;

  return (
    <div className="multi-code-wrap">
      <div className="lang-bar">
        <div className="lang-tabs" role="tablist" aria-label={title ? `${title} language selector` : "Code language selector"}>
          {available.map((item) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={currentKey === item.key}
              className={`lang-tab ${currentKey === item.key ? "is-active" : ""}`}
              onClick={() => setActiveLang(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>
        {title && <strong className="multi-code-title">{title}</strong>}
      </div>

      {description && (
        <p className="multi-code-desc"><InlineText text={description} /></p>
      )}

      {languageNote && (
        <div className="lang-note">
          <Info size={14} />
          <span><InlineText text={languageNote} /></span>
        </div>
      )}

      <CodeBlock
        title={current.title}
        language={currentLabel}
        code={current.code}
        caption={current.explanation}
        variant={variant}
      />

      {current.keyLines?.length > 0 && (
        <ul className="code-key-lines">
          {current.keyLines.map((line, idx) => (
            <li key={idx}><InlineText text={line} /></li>
          ))}
        </ul>
      )}
    </div>
  );
}

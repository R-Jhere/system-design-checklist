import React, { useMemo, useState } from "react";
import { CheckCircle2, Info, XCircle } from "lucide-react";
import CodeBlock from "../common/CodeBlock.jsx";
import { FormattedText, InlineText } from "../../utils/formatText.jsx";

const LANG_ORDER = [
  { key: "c", label: "C" },
  { key: "cpp", label: "C++" },
  { key: "python", label: "Python" }
];

export default function BadVsGoodCard({ item, index }) {
  const available = useMemo(() => {
    if (!item?.languages) return [];
    return LANG_ORDER.filter(
      (lang) => Boolean(item.languages[lang.key]?.badCode || item.languages[lang.key]?.goodCode)
    );
  }, [item]);

  const [activeLang, setActiveLang] = useState(() => available[0]?.key || "python");

  if (!item) return null;

  const hasMulti = available.length > 0;
  const currentKey = available.some((l) => l.key === activeLang) ? activeLang : available[0]?.key;
  const currentLangEntry = hasMulti ? item.languages[currentKey] : null;
  const currentLangLabel =
    LANG_ORDER.find((l) => l.key === currentKey)?.label || item.language || "javascript";

  const badCode = hasMulti ? currentLangEntry?.badCode : item.badCode;
  const goodCode = hasMulti ? currentLangEntry?.goodCode : item.goodCode;
  const whyBad = currentLangEntry?.whyBad || item.whyBad;
  const whyGood = currentLangEntry?.whyGood || item.whyGood;
  const keyLines = currentLangEntry?.keyLines || item.keyLines;

  return (
    <article className="bvg-card">
      <div className="bvg-header">
        <span className="bvg-index">EXAMPLE {String(index + 1).padStart(2, "0")}</span>
        <h3>{item.principle}</h3>
      </div>

      {item.problem && (
        <p className="bvg-problem"><InlineText text={item.problem} /></p>
      )}

      {hasMulti && (
        <div className="lang-bar">
          <div className="lang-tabs" role="tablist" aria-label={`${item.principle} language selector`}>
            {available.map((lang) => (
              <button
                key={lang.key}
                type="button"
                role="tab"
                aria-selected={currentKey === lang.key}
                className={`lang-tab ${currentKey === lang.key ? "is-active" : ""}`}
                onClick={() => setActiveLang(lang.key)}
              >
                {lang.label}
              </button>
            ))}
          </div>
          <span className="lang-bar-hint">Switch language across both designs</span>
        </div>
      )}

      {item.languageNote && (
        <div className="lang-note">
          <Info size={14} />
          <span><InlineText text={item.languageNote} /></span>
        </div>
      )}

      <div className="bvg-grid">
        <div className="bvg-col bvg-bad">
          <div className="bvg-col-head">
            <XCircle size={16} />
            <span>{currentLangEntry?.badTitle || item.badTitle || "Problematic Design"}</span>
          </div>
          {badCode && (
            <CodeBlock
              language={currentLangLabel}
              code={badCode}
              variant="bad"
            />
          )}
          {whyBad && (
            <div className="bvg-explanation">
              <strong>Why this breaks:</strong>
              <FormattedText text={whyBad} />
            </div>
          )}
        </div>

        <div className="bvg-col bvg-good">
          <div className="bvg-col-head">
            <CheckCircle2 size={16} />
            <span>{currentLangEntry?.goodTitle || item.goodTitle || "Improved Design"}</span>
          </div>
          {goodCode && (
            <CodeBlock
              language={currentLangLabel}
              code={goodCode}
              variant="good"
            />
          )}
          {whyGood && (
            <div className="bvg-explanation">
              <strong>Why this is better:</strong>
              <FormattedText text={whyGood} />
            </div>
          )}
          {keyLines?.length > 0 && (
            <ul className="code-key-lines">
              {keyLines.map((line, idx) => (
                <li key={idx}><InlineText text={line} /></li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </article>
  );
}

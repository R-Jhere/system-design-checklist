import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { highlightCode } from "../../utils/syntaxHighlight.jsx";
import { InlineText } from "../../utils/formatText.jsx";

export default function CodeBlock({
  title,
  language = "code",
  caption,
  code,
  variant = "default",
  headerSlot = null
}) {
  const [copied, setCopied] = useState(false);

  if (!code || !code.trim()) return null;

  async function handleCopy() {
    const payload = code.trim();
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(payload);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
        return;
      }
    } catch {
      // Fall through to execCommand fallback.
    }

    try {
      const area = document.createElement("textarea");
      area.value = payload;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(area);
      if (ok) {
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }
    } catch {
      // Clipboard unavailable; ignore silently.
    }
  }

  return (
    <div className={`code-block-box variant-${variant}`}>
      <div className="code-block-bar">
        <div className="code-block-meta">
          <span className="code-lang-pill">{String(language).toUpperCase()}</span>
          {title && <strong className="code-block-title">{title}</strong>}
        </div>
        <div className="code-block-actions">
          {headerSlot}
          <button type="button" className="code-copy-btn" onClick={handleCopy}>
            {copied ? <><Check size={12} /> COPIED</> : <><Copy size={12} /> COPY</>}
          </button>
        </div>
      </div>
      <pre className="code-pre"><code>{highlightCode(code.trim(), language)}</code></pre>
      {caption && <p className="code-caption"><InlineText text={caption} /></p>}
    </div>
  );
}

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

export default function CodeBlock({ title, language = "code", caption, code, variant = "default" }) {
  const [copied, setCopied] = useState(false);

  if (!code || !code.trim()) return null;

  async function handleCopy() {
    try {
      await navigator.clipboard?.writeText(code.trim());
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API unavailable in restricted contexts; ignore silently.
    }
  }

  return (
    <div className={`code-block-box variant-${variant}`}>
      <div className="code-block-bar">
        <div className="code-block-meta">
          <span className="code-lang-pill">{String(language).toUpperCase()}</span>
          {title && <strong className="code-block-title">{title}</strong>}
        </div>
        <button type="button" className="code-copy-btn" onClick={handleCopy}>
          {copied ? <><Check size={12} /> COPIED</> : <><Copy size={12} /> COPY</>}
        </button>
      </div>
      <pre className="code-pre"><code>{code.trim()}</code></pre>
      {caption && <p className="code-caption">{caption}</p>}
    </div>
  );
}

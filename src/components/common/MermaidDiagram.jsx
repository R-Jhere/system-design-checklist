import React, { useEffect, useId, useState } from "react";
import { AlertTriangle, Code2, Eye } from "lucide-react";

let mermaidPromise = null;
let mermaidInitialized = false;
let renderSeq = 0;

async function getMermaid() {
  if (!mermaidPromise) {
    mermaidPromise = import("mermaid").then((mod) => mod.default || mod);
  }
  const mermaid = await mermaidPromise;
  if (!mermaidInitialized) {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      theme: "base",
      themeVariables: {
        fontFamily: "'Space Grotesk', sans-serif",
        fontSize: "14px",
        primaryColor: "#ffe45c",
        primaryTextColor: "#171717",
        primaryBorderColor: "#171717",
        lineColor: "#171717",
        secondaryColor: "#8bcfff",
        secondaryTextColor: "#171717",
        secondaryBorderColor: "#171717",
        tertiaryColor: "#baf28e",
        tertiaryTextColor: "#171717",
        tertiaryBorderColor: "#171717",
        background: "#fff9e9",
        mainBkg: "#ffffff",
        nodeBorder: "#171717",
        clusterBkg: "#fff9e9",
        clusterBorder: "#171717",
        edgeLabelBackground: "#fff9e9"
      },
      flowchart: {
        useMaxWidth: true,
        htmlLabels: true,
        curve: "basis"
      },
      sequence: {
        useMaxWidth: true
      },
      class: {
        useMaxWidth: true
      },
      er: {
        useMaxWidth: true
      }
    });
    mermaidInitialized = true;
  }
  return mermaid;
}

export default function MermaidDiagram({ chart, title = "Architecture Diagram", caption }) {
  const reactId = useId();
  const safeId = `mermaid-${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [svg, setSvg] = useState("");
  const [error, setError] = useState("");
  const [showSource, setShowSource] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setError("");
    setSvg("");

    if (!chart || !chart.trim()) {
      return undefined;
    }

    const renderId = `${safeId}-${++renderSeq}`;

    getMermaid()
      .then((mermaid) => mermaid.render(renderId, chart.trim()))
      .then((result) => {
        if (!cancelled) {
          setSvg(result.svg || "");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err?.message || "Unable to render diagram.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [chart, safeId]);

  if (!chart || !chart.trim()) return null;

  return (
    <figure className="mermaid-box">
      <div className="mermaid-toolbar">
        <span className="mermaid-label">{title}</span>
        <button
          type="button"
          className="mermaid-toggle"
          onClick={() => setShowSource((v) => !v)}
        >
          {showSource ? <><Eye size={13} /> VIEW DIAGRAM</> : <><Code2 size={13} /> VIEW SOURCE</>}
        </button>
      </div>

      {error ? (
        <div className="mermaid-fallback" role="alert">
          <div className="mermaid-error-banner">
            <AlertTriangle size={16} />
            <span>Diagram preview unavailable: {error}</span>
          </div>
          <pre className="mermaid-source"><code>{chart.trim()}</code></pre>
        </div>
      ) : showSource ? (
        <pre className="mermaid-source"><code>{chart.trim()}</code></pre>
      ) : svg ? (
        <div
          className="mermaid-viewport"
          aria-label={title}
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <div className="mermaid-loading">Rendering diagram...</div>
      )}

      {caption && <figcaption className="mermaid-caption">{caption}</figcaption>}
    </figure>
  );
}

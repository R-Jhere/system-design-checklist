import React, { useEffect, useId, useState } from "react";
import { AlertTriangle, Code2, Eye } from "lucide-react";
import { InlineText } from "../../utils/formatText.jsx";

let mermaidPromise = null;
let mermaidInitialized = false;
let renderSeq = 0;
let renderQueue = Promise.resolve();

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
        fontSize: "15px",
        darkMode: false,
        background: "#fffdf6",
        mainBkg: "#ffffff",
        secondBkg: "#fff4b8",
        nodeBkg: "#ffffff",
        nodeBorder: "#171717",
        primaryColor: "#ffe45c",
        primaryTextColor: "#171717",
        primaryBorderColor: "#171717",
        secondaryColor: "#cfeaff",
        secondaryTextColor: "#171717",
        secondaryBorderColor: "#171717",
        tertiaryColor: "#d9f8c4",
        tertiaryTextColor: "#171717",
        tertiaryBorderColor: "#171717",
        lineColor: "#171717",
        textColor: "#171717",
        clusterBkg: "#fff6d6",
        clusterBorder: "#171717",
        edgeLabelBackground: "#ffe45c",
        classText: "#171717",
        actorBkg: "#ffe45c",
        actorBorder: "#171717",
        actorTextColor: "#171717",
        actorLineColor: "#171717",
        signalColor: "#171717",
        signalTextColor: "#171717",
        labelBoxBkgColor: "#fff4b8",
        labelBoxBorderColor: "#171717",
        labelTextColor: "#171717",
        noteBkgColor: "#cfeaff",
        noteBorderColor: "#171717",
        noteTextColor: "#171717",
        activationBkgColor: "#baf28e",
        activationBorderColor: "#171717"
      },
      flowchart: {
        useMaxWidth: true,
        htmlLabels: true,
        nodeSpacing: 36,
        rankSpacing: 46,
        padding: 16,
        curve: "basis"
      },
      sequence: {
        useMaxWidth: true,
        diagramMarginX: 20,
        diagramMarginY: 16,
        actorMargin: 50,
        boxMargin: 10,
        messageMargin: 38,
        mirrorActors: false
      },
      class: {
        useMaxWidth: true,
        padding: 16
      },
      er: {
        useMaxWidth: true,
        layoutDirection: "TB"
      }
    });
    mermaidInitialized = true;
  }
  return mermaid;
}

export default function MermaidDiagram({
  chart,
  title = "Architecture Diagram",
  caption,
  walkthrough = ""
}) {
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

    renderQueue = renderQueue
      .catch(() => {})
      .then(() => getMermaid())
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

      {(caption || walkthrough) && (
        <figcaption className="mermaid-caption">
          {caption && <div><strong>What this shows:</strong> <InlineText text={caption} /></div>}
          {walkthrough && <div className="mermaid-walkthrough"><InlineText text={walkthrough} /></div>}
        </figcaption>
      )}
    </figure>
  );
}

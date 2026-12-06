import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import CodeBlock from "../common/CodeBlock.jsx";
import { FormattedText } from "../../utils/formatText.jsx";

export default function BadVsGoodCard({ item, index }) {
  if (!item) return null;

  return (
    <article className="bvg-card">
      <div className="bvg-header">
        <span className="bvg-index">EXAMPLE {String(index + 1).padStart(2, "0")}</span>
        <h3>{item.principle}</h3>
      </div>

      {item.problem && <p className="bvg-problem">{item.problem}</p>}

      <div className="bvg-grid">
        <div className="bvg-col bvg-bad">
          <div className="bvg-col-head">
            <XCircle size={16} />
            <span>{item.badTitle || "Problematic Design"}</span>
          </div>
          {item.badCode && (
            <CodeBlock
              language={item.language || "javascript"}
              code={item.badCode}
              variant="bad"
            />
          )}
          {item.whyBad && (
            <div className="bvg-explanation">
              <strong>Why this hurts:</strong>
              <FormattedText text={item.whyBad} />
            </div>
          )}
        </div>

        <div className="bvg-col bvg-good">
          <div className="bvg-col-head">
            <CheckCircle2 size={16} />
            <span>{item.goodTitle || "Improved Design"}</span>
          </div>
          {item.goodCode && (
            <CodeBlock
              language={item.language || "javascript"}
              code={item.goodCode}
              variant="good"
            />
          )}
          {item.whyGood && (
            <div className="bvg-explanation">
              <strong>Why this is better:</strong>
              <FormattedText text={item.whyGood} />
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

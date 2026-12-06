import React from "react";
import { ArrowLeft, ArrowRight, Layers } from "lucide-react";
import { topicHref, unitHref } from "../../utils/router.js";

export default function TopicNavFooter({ prev, next, unit }) {
  return (
    <nav className="topic-pager" aria-label="Topic navigation">
      {prev ? (
        <a className="pager-card pager-prev" href={topicHref(prev.id)}>
          <span className="pager-kicker"><ArrowLeft size={13} /> PREVIOUS TOPIC</span>
          <strong>{prev.title}</strong>
          <small>UNIT {prev.unitNumber}</small>
        </a>
      ) : (
        <div className="pager-card pager-disabled" aria-hidden="true">
          <span className="pager-kicker">START OF SYLLABUS</span>
          <strong>First topic reached</strong>
        </div>
      )}

      {unit && (
        <a className={`pager-unit ${unit.color}`} href={unitHref(unit.id)}>
          <Layers size={16} />
          <span>UNIT {unit.number}</span>
        </a>
      )}

      {next ? (
        <a className="pager-card pager-next" href={topicHref(next.id)}>
          <span className="pager-kicker">NEXT TOPIC <ArrowRight size={13} /></span>
          <strong>{next.title}</strong>
          <small>UNIT {next.unitNumber}</small>
        </a>
      ) : (
        <div className="pager-card pager-disabled" aria-hidden="true">
          <span className="pager-kicker">END OF SYLLABUS</span>
          <strong>Final topic reached</strong>
        </div>
      )}
    </nav>
  );
}

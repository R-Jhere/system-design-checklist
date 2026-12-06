import React from "react";
import { Check, Layers } from "lucide-react";
import { topicHref, unitHref } from "../../utils/router.js";

export default function TopicSidebar({ unit, currentTopicId, completedSet, sectionLinks = [] }) {
  if (!unit) return null;

  return (
    <aside className="topic-sidebar" aria-label="Unit and lesson navigation">
      {sectionLinks.length > 0 && (
        <div className="sidebar-box">
          <div className="sidebar-title">ON THIS PAGE</div>
          <ul className="sidebar-links">
            {sectionLinks.map((sec) => (
              <li key={sec.id}>
                <button
                  type="button"
                  className="sidebar-jump-btn"
                  onClick={() => document.getElementById(sec.id)?.scrollIntoView({ behavior: "smooth", block: "start" })}
                >
                  {sec.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="sidebar-box">
        <div className={`sidebar-unit-head ${unit.color}`}>
          <a href={unitHref(unit.id)} className="sidebar-unit-link">
            <Layers size={14} />
            <span>UNIT {unit.number}: {unit.title}</span>
          </a>
        </div>
        <ul className="sidebar-topic-list">
          {unit.topics.map((topicTitle, index) => {
            const id = `${unit.id}-${index}`;
            const isCurrent = id === currentTopicId;
            const isDone = completedSet.has(id);
            return (
              <li key={id}>
                <a
                  href={topicHref(id)}
                  className={`sidebar-topic-link ${isCurrent ? "is-active" : ""} ${isDone ? "is-done" : ""}`}
                  aria-current={isCurrent ? "page" : undefined}
                >
                  <span className="sidebar-check">{isDone ? <Check size={12} /> : index + 1}</span>
                  <span>{topicTitle}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}

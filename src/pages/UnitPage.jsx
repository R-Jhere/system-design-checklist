import React, { useMemo } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import Topbar from "../components/layout/Topbar.jsx";
import Footer from "../components/layout/Footer.jsx";
import { UNITS, getUnitById } from "../content/units.js";
import { hasTopicContent } from "../content/topics/index.js";
import { dashboardHref, topicHref, unitHref } from "../utils/router.js";

export default function UnitPage({ unitId, completed, onToggleTopic }) {
  const unit = getUnitById(unitId);
  const completedSet = useMemo(() => new Set(completed), [completed]);

  if (!unit) {
    return (
      <main className="page-shell">
        <Topbar showBackToDashboard />
        <div className="lesson-card">
          <h2>Unit not found</h2>
          <p><a href={dashboardHref()}>Return to checklist</a></p>
        </div>
        <Footer />
      </main>
    );
  }

  const unitIndex = UNITS.findIndex((u) => u.id === unit.id);
  const prevUnit = unitIndex > 0 ? UNITS[unitIndex - 1] : null;
  const nextUnit = unitIndex < UNITS.length - 1 ? UNITS[unitIndex + 1] : null;

  const ids = unit.topics.map((_, i) => `${unit.id}-${i}`);
  const doneCount = ids.filter((id) => completedSet.has(id)).length;
  const percent = Math.round((doneCount / ids.length) * 100);

  return (
    <main className="page-shell">
      <Topbar showBackToDashboard />

      <div className="breadcrumbs" aria-label="Breadcrumb">
        <a href={dashboardHref()}>CHECKLIST</a>
        <span>/</span>
        <span>UNIT {unit.number}</span>
      </div>

      <section className={`unit-hero-card ${unit.color}`}>
        <div className="unit-hero-top">
          <div>
            <span className="section-kicker">UNIT {unit.number} SYLLABUS</span>
            <h1>{unit.title}</h1>
          </div>
          <div className="unit-hero-stat">
            <strong>{doneCount}<small>/{ids.length}</small></strong>
            <span>TOPICS DONE ({percent}%)</span>
          </div>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${percent}%` }} />
        </div>
        <div className="unit-switcher" aria-label="Switch unit">
          {UNITS.map((u) => (
            <a
              key={u.id}
              href={unitHref(u.id)}
              className={`unit-switch-pill ${u.color} ${u.id === unit.id ? "is-current" : ""}`}
            >
              UNIT {u.number}
            </a>
          ))}
        </div>
      </section>

      <section className="unit-topic-grid" aria-label="Topics in unit">
        {unit.topics.map((title, index) => {
          const id = `${unit.id}-${index}`;
          const checked = completedSet.has(id);
          const ready = hasTopicContent(id);
          return (
            <div className={`unit-topic-card ${checked ? "is-done" : ""}`} key={id}>
              <div className="unit-topic-card-left">
                <label className="topic-check-wrap" aria-label={`Mark ${title} as completed`}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleTopic(id)}
                  />
                  <span className="custom-check"><Check size={15} /></span>
                </label>
                <div>
                  <span className="unit-overline">TOPIC {index + 1} · {id}</span>
                  <a className="unit-topic-title" href={topicHref(id)}>{title}</a>
                </div>
              </div>
              <div className="unit-topic-card-right">
                {ready ? (
                  <span className="sample-label">LESSON READY</span>
                ) : (
                  <span className="pending-label">PHASE 2</span>
                )}
                <a className="action-button dark-button" href={topicHref(id)}>
                  OPEN LESSON <ArrowRight size={14} />
                </a>
              </div>
            </div>
          );
        })}
      </section>

      <nav className="topic-pager" aria-label="Unit navigation">
        {prevUnit ? (
          <a className="pager-card pager-prev" href={unitHref(prevUnit.id)}>
            <span className="pager-kicker"><ArrowLeft size={13} /> PREVIOUS UNIT</span>
            <strong>UNIT {prevUnit.number}: {prevUnit.title}</strong>
          </a>
        ) : (
          <div className="pager-card pager-disabled" aria-hidden="true">
            <span className="pager-kicker">FIRST UNIT</span>
            <strong>Unit 01</strong>
          </div>
        )}

        <a className="pager-unit" href={dashboardHref()}>
          <span>ALL UNITS</span>
        </a>

        {nextUnit ? (
          <a className="pager-card pager-next" href={unitHref(nextUnit.id)}>
            <span className="pager-kicker">NEXT UNIT <ArrowRight size={13} /></span>
            <strong>UNIT {nextUnit.number}: {nextUnit.title}</strong>
          </a>
        ) : (
          <div className="pager-card pager-disabled" aria-hidden="true">
            <span className="pager-kicker">FINAL UNIT</span>
            <strong>Unit 05</strong>
          </div>
        )}
      </nav>

      <Footer />
    </main>
  );
}

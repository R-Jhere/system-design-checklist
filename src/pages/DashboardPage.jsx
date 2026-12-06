import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownToLine, ArrowRight, ArrowUpFromLine, BookOpen, Check, CheckCheck,
  ChevronDown, CircleHelp, RotateCcw, Search, Sparkles, Trophy, X
} from "lucide-react";
import Topbar from "../components/layout/Topbar.jsx";
import Footer from "../components/layout/Footer.jsx";
import { ALL_IDS, TOPIC_KEYWORDS, UNITS } from "../content/units.js";
import { hasTopicContent, READY_TOPIC_IDS } from "../content/topics/index.js";
import { createProgressExportPayload, parseProgressImport } from "../services/storage.js";
import { topicHref, unitHref } from "../utils/router.js";

export default function DashboardPage({ completed, onToggleTopic, onReplaceCompleted, anchorId }) {
  const [query, setQuery] = useState("");
  const [showOnlyRemaining, setShowOnlyRemaining] = useState(false);
  const [expanded, setExpanded] = useState(() => UNITS.map((unit) => unit.id));
  const [showResetDialog, setShowResetDialog] = useState(false);
  const fileInput = useRef(null);

  useEffect(() => {
    if (anchorId) {
      setExpanded((current) => (current.includes(anchorId) ? current : [...current, anchorId]));
      requestAnimationFrame(() => {
        document.getElementById(anchorId)?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }, [anchorId]);

  const completedSet = useMemo(() => new Set(completed), [completed]);
  const total = ALL_IDS.length;
  const done = completed.length;
  const percent = Math.round((done / total) * 100);

  const unitStats = useMemo(
    () =>
      UNITS.map((unit) => {
        const ids = unit.topics.map((_, i) => `${unit.id}-${i}`);
        const count = ids.filter((id) => completedSet.has(id)).length;
        return {
          ...unit,
          count,
          total: ids.length,
          percent: Math.round((count / ids.length) * 100)
        };
      }),
    [completedSet]
  );

  function toggleUnit(unitId) {
    setExpanded((current) =>
      current.includes(unitId) ? current.filter((id) => id !== unitId) : [...current, unitId]
    );
  }

  function exportProgress() {
    const payload = createProgressExportPayload(completed);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "system-design-progress.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  function importProgress(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const importedIds = parseProgressImport(reader.result);
        onReplaceCompleted(importedIds);
      } catch {
        window.alert("That file doesn't look like a valid checklist progress export.");
      }
      event.target.value = "";
    };
    reader.readAsText(file);
  }

  const filteredUnits = unitStats
    .map((unit) => ({
      ...unit,
      visibleTopics: unit.topics
        .map((topic, index) => ({ topic, id: `${unit.id}-${index}` }))
        .filter((item) => {
          const needle = query.trim().toLowerCase();
          const keywords = TOPIC_KEYWORDS[item.id] || [];
          const matchesSearch =
            !needle ||
            item.topic.toLowerCase().includes(needle) ||
            unit.title.toLowerCase().includes(needle) ||
            keywords.some((kw) => kw.includes(needle));
          const matchesStatus = !showOnlyRemaining || !completedSet.has(item.id);
          return matchesSearch && matchesStatus;
        })
    }))
    .filter((unit) => unit.visibleTopics.length > 0);

  return (
    <main className="page-shell">
      <Topbar />

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={15} /> YOUR EXAM COMMAND CENTER</div>
          <h1>BUILD.<br /><span>DESIGN.</span><br />SCALE<span className="hero-period">.</span></h1>
          <p className="hero-description">
            One syllabus. Five units. Every concept accounted for. Study structured lessons and track your System Design end-sem preparation, one topic at a time.
          </p>
          <div className="hero-tags">
            <span>05 UNITS</span>
            <span>{total} TOPICS</span>
            <span>{READY_TOPIC_IDS.length} PILOT LESSONS READY</span>
            <a className="hero-sample-tag" href={topicHref("unit-1-2")}>
              <BookOpen size={12} /> PILOT 1: CLEAN CODING
            </a>
          </div>
        </div>
        <div className="hero-sticker" aria-label="Stay consistent">
          <div className="sticker-star">✳</div>
          <strong>NO<br />ZERO<br />DAYS.</strong>
          <span>SHOW UP & SHIP IT</span>
        </div>
      </section>

      <section className="dashboard" aria-label="Preparation progress">
        <div className="progress-card main-progress">
          <div className="card-topline">
            <span className="card-label">YOUR PREPARATION</span>
            <span className="live-chip"><span /> LIVE TRACKING</span>
          </div>
          <div className="progress-number-row">
            <strong>{percent}<small>%</small></strong>
            <div className="progress-count"><b>{done} / {total}</b><span>TOPICS COMPLETED</span></div>
          </div>
          <div className="progress-track"><div className="progress-fill" style={{ width: `${percent}%` }} /></div>
          <div className="progress-bottom"><span>KEEP THE MOMENTUM GOING</span><b>{total - done} LEFT</b></div>
        </div>
        <div className="mini-stats">
          <div className="mini-stat stat-yellow"><span>COMPLETED</span><strong>{done.toString().padStart(2, "0")}</strong><CheckCheck size={22} /></div>
          <div className="mini-stat stat-pink"><span>REMAINING</span><strong>{(total - done).toString().padStart(2, "0")}</strong><CircleHelp size={22} /></div>
          <div className="mini-stat stat-green"><span>UNITS</span><strong>05</strong><Trophy size={22} /></div>
        </div>
      </section>

      <section className="unit-overview" aria-label="Unit progress">
        <div className="section-heading">
          <div><span className="section-kicker">THE BIG PICTURE</span><h2>UNIT BREAKDOWN<span>.</span></h2></div>
          <span className="section-side-note">PROGRESS, NOT PERFECTION.</span>
        </div>
        <div className="unit-grid">
          {unitStats.map((unit) => (
            <button
              type="button"
              className={`unit-tile ${unit.color}`}
              key={unit.id}
              onClick={() => {
                setExpanded((current) => (current.includes(unit.id) ? current : [...current, unit.id]));
                document.getElementById(unit.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
            >
              <span className="tile-number">UNIT {unit.number}</span>
              <strong>{unit.count}<small>/{unit.total}</small></strong>
              <span className="tile-title">{unit.title}</span>
              <div className="tile-track"><i style={{ width: `${unit.percent}%` }} /></div>
            </button>
          ))}
        </div>
      </section>

      <section className="checklist-section">
        <div className="section-heading checklist-heading">
          <div><span className="section-kicker">THE WORK STARTS HERE</span><h2>YOUR CHECKLIST<span>.</span></h2></div>
          <div className="tools-row">
            <label className="search-box">
              <Search size={17} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Find a topic..."
                aria-label="Search topics"
              />
              {query && (
                <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
                  <X size={15} />
                </button>
              )}
            </label>
            <button
              type="button"
              className={`filter-button ${showOnlyRemaining ? "active" : ""}`}
              onClick={() => setShowOnlyRemaining((v) => !v)}
            >
              {showOnlyRemaining ? "SHOW ALL" : "REMAINING ONLY"}
            </button>
          </div>
        </div>

        <div className="checklist-list">
          {filteredUnits.map((unit) => {
            const isExpanded = expanded.includes(unit.id) || query.trim().length > 0 || showOnlyRemaining;
            return (
              <article className={`unit-card ${unit.color}`} id={unit.id} key={unit.id}>
                <div className={`unit-card-bar ${unit.color}`}>
                  <button
                    type="button"
                    className="unit-card-header"
                    onClick={() => toggleUnit(unit.id)}
                    aria-expanded={isExpanded}
                  >
                    <div className="unit-heading-left">
                      <span className="unit-index">{unit.number}</span>
                      <div>
                        <span className="unit-overline">UNIT {unit.number}</span>
                        <h3>{unit.title}</h3>
                      </div>
                    </div>
                    <div className="unit-heading-right">
                      <span className="unit-completion">{unit.count}<i>/</i>{unit.total} DONE</span>
                      <span className="chevron"><ChevronDown size={20} /></span>
                    </div>
                  </button>
                  <a
                    className="unit-open-link"
                    href={unitHref(unit.id)}
                    title={`Open Unit ${unit.number} page`}
                  >
                    UNIT <ArrowRight size={13} />
                  </a>
                </div>
                <div className="unit-card-progress"><span style={{ width: `${unit.percent}%` }} /></div>
                {isExpanded && (
                  <div className="topic-list">
                    {unit.visibleTopics.map(({ topic, id }) => {
                      const checked = completedSet.has(id);
                      const hasLesson = hasTopicContent(id);
                      return (
                        <div className={`topic-row ${checked ? "is-done" : ""}`} key={id}>
                          <label className="topic-check-wrap" aria-label={`Mark ${topic} as completed`}>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => onToggleTopic(id)}
                            />
                            <span className="custom-check"><Check size={15} /></span>
                          </label>
                          <a className="topic-link" href={topicHref(id)}>
                            {topic}
                          </a>
                          <div className="topic-row-meta">
                            {hasLesson && <span className="sample-label">LESSON READY</span>}
                            {checked && <span className="done-label">DONE</span>}
                            <a className="topic-study-btn" href={topicHref(id)}>
                              STUDY <ArrowRight size={12} />
                            </a>
                          </div>
                        </div>
                      );
                    })}
                    {unit.visibleTopics.length === 0 && (
                      <p className="empty-state">No matching topics in this unit.</p>
                    )}
                  </div>
                )}
              </article>
            );
          })}
          {filteredUnits.length === 0 && (
            <div className="no-results">NO TOPICS FOUND. TRY ANOTHER SEARCH.</div>
          )}
        </div>
      </section>

      {done === total && (
        <section className="victory-banner">
          <Trophy size={28} />
          <div>
            <b>ALL TOPICS COMPLETED!</b>
            <span>That's the checklist cleared. Now go crush that exam.</span>
          </div>
          <Sparkles size={25} />
        </section>
      )}

      <section className="bottom-tools">
        <div>
          <span className="section-kicker">YOUR DATA, YOUR CONTROL</span>
          <h3>Keep your progress safe.</h3>
          <p>Progress saves automatically in this browser. Export a backup or import it on another device.</p>
        </div>
        <div className="backup-actions">
          <button type="button" className="action-button dark-button" onClick={exportProgress}>
            <ArrowDownToLine size={17} /> EXPORT PROGRESS
          </button>
          <button
            type="button"
            className="action-button light-button"
            onClick={() => fileInput.current?.click()}
          >
            <ArrowUpFromLine size={17} /> IMPORT PROGRESS
          </button>
          <input ref={fileInput} type="file" accept="application/json,.json" onChange={importProgress} hidden />
          <button type="button" className="reset-button" onClick={() => setShowResetDialog(true)}>
            <RotateCcw size={15} /> RESET CHECKLIST
          </button>
        </div>
      </section>

      <Footer />

      {showResetDialog && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(e) => e.target === e.currentTarget && setShowResetDialog(false)}
        >
          <div className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="reset-title">
            <div className="modal-icon"><RotateCcw size={23} /></div>
            <h3 id="reset-title">START FRESH?</h3>
            <p>
              This will clear all {done} completed topics from this browser. Export your progress first if you want a backup.
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="light-button action-button"
                onClick={() => setShowResetDialog(false)}
              >
                CANCEL
              </button>
              <button
                type="button"
                className="dark-button action-button"
                onClick={() => {
                  onReplaceCompleted([]);
                  setShowResetDialog(false);
                }}
              >
                YES, RESET
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

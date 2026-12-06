import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowDownToLine, ArrowUpFromLine, Check, CheckCheck, ChevronDown,
  CircleHelp, Github, RotateCcw, Search, Sparkles, Trophy, X
} from "lucide-react";
import "./styles.css";

const UNITS = [
  {
    id: "unit-1", number: "01", title: "OOP & UML Fundamentals", color: "yellow",
    topics: [
      "Four OOP pillars with examples",
      "Inheritance vs Composition",
      "Clean Coding and Code Smells",
      "UML Class Diagram",
      "UML Sequence Diagram",
      "ER Diagram and Cardinality",
      "Machine Coding Process"
    ]
  },
  {
    id: "unit-2", number: "02", title: "SOLID, Design Patterns & LLD", color: "pink",
    topics: [
      "All five SOLID principles (SRP, OCP, LSP, ISP, DIP)",
      "All 11 Design Patterns (as per syllabus)",
      "Creational Design Patterns",
      "Structural Design Patterns",
      "Behavioral Design Patterns",
      "Factory Method vs Abstract Factory",
      "Adapter vs Decorator vs Proxy",
      "Strategy vs Observer vs Command",
      "LLD Design Process",
      "Parking Lot System Design",
      "ATM System Design",
      "LRU Cache Design"
    ]
  },
  {
    id: "unit-3", number: "03", title: "System Architecture & Distributed Systems", color: "blue",
    topics: [
      "Monolithic vs N-tier Architecture",
      "Vertical vs Horizontal Scaling",
      "Latency vs Throughput",
      "REST vs RPC vs GraphQL vs WebSockets",
      "L4 vs L7 Load Balancing",
      "Load Balancing Algorithms",
      "Five Caching Strategies",
      "LRU vs LFU",
      "ACID vs BASE",
      "CAP Theorem",
      "Replication vs Sharding"
    ]
  },
  {
    id: "unit-4", number: "04", title: "NoSQL, Messaging & Security", color: "green",
    topics: [
      "Four Types of NoSQL Databases",
      "Synchronous vs Asynchronous Processing",
      "RabbitMQ vs Kafka vs Pub/Sub",
      "Backpressure and Dead Letter Queue (DLQ)",
      "Authentication vs Authorization",
      "Session vs JWT",
      "OAuth 2.0 vs OIDC",
      "HTTPS and TLS"
    ]
  },
  {
    id: "unit-5", number: "05", title: "System Design Case Studies", color: "purple",
    topics: [
      "Food Delivery System",
      "Ride Sharing System",
      "Payment System",
      "URL Shortener",
      "Stock Trading System",
      "E-commerce System",
      "Social Media System",
      "Real-Time Chat System"
    ]
  }
];

const STORAGE_KEY = "system-design-endsem-checklist-v1";
const ALL_IDS = UNITS.flatMap(unit => unit.topics.map((_, i) => `${unit.id}-${i}`));

function readSaved() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter(id => ALL_IDS.includes(id)) : [];
  } catch {
    return [];
  }
}

function App() {
  const [completed, setCompleted] = useState(readSaved);
  const [query, setQuery] = useState("");
  const [showOnlyRemaining, setShowOnlyRemaining] = useState(false);
  const [expanded, setExpanded] = useState(() => UNITS.map(unit => unit.id));
  const [showResetDialog, setShowResetDialog] = useState(false);
  const fileInput = useRef(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
  }, [completed]);

  const total = ALL_IDS.length;
  const done = completed.length;
  const percent = Math.round((done / total) * 100);

  const unitStats = useMemo(() => UNITS.map(unit => {
    const ids = unit.topics.map((_, i) => `${unit.id}-${i}`);
    const count = ids.filter(id => completed.includes(id)).length;
    return { ...unit, count, total: ids.length, percent: Math.round(count / ids.length * 100) };
  }), [completed]);

  function toggle(id) {
    setCompleted(current => current.includes(id)
      ? current.filter(item => item !== id)
      : [...current, id]);
  }

  function toggleUnit(unitId) {
    setExpanded(current => current.includes(unitId)
      ? current.filter(id => id !== unitId)
      : [...current, unitId]);
  }

  function exportProgress() {
    const blob = new Blob([JSON.stringify({
      app: "System Design End-Sem Checklist",
      exportedAt: new Date().toISOString(),
      completed
    }, null, 2)], { type: "application/json" });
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
        const data = JSON.parse(reader.result);
        const incoming = Array.isArray(data) ? data : data.completed;
        if (!Array.isArray(incoming)) throw new Error("Invalid file");
        setCompleted([...new Set(incoming.filter(id => ALL_IDS.includes(id)))]);
      } catch {
        window.alert("That file doesn't look like a valid checklist progress export.");
      }
      event.target.value = "";
    };
    reader.readAsText(file);
  }

  const filteredUnits = unitStats.map(unit => ({
    ...unit,
    visibleTopics: unit.topics
      .map((topic, index) => ({ topic, id: `${unit.id}-${index}` }))
      .filter(item => {
        const matchesSearch = item.topic.toLowerCase().includes(query.toLowerCase());
        const matchesStatus = !showOnlyRemaining || !completed.includes(item.id);
        return matchesSearch && matchesStatus;
      })
  })).filter(unit => unit.visibleTopics.length > 0);

  return (
    <main className="page-shell">
      <nav className="topbar">
        <a className="brand" href="#" aria-label="System Design checklist home">
          <span className="brand-mark">SD.</span>
          <span>CHECKLIST<span className="brand-dot">_</span></span>
        </a>
        <div className="topbar-right">
          <span className="status-pill"><span className="status-dot" /> END-SEM MODE</span>
          <a className="github-link" href="https://github.com/" target="_blank" rel="noreferrer" aria-label="GitHub">
            <Github size={19} />
          </a>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={15} /> YOUR EXAM COMMAND CENTER</div>
          <h1>BUILD.<br /><span>DESIGN.</span><br />SCALE<span className="hero-period">.</span></h1>
          <p className="hero-description">One syllabus. Five units. Every concept accounted for. Track your System Design end-sem preparation, one checkbox at a time.</p>
          <div className="hero-tags">
            <span>05 UNITS</span><span>{total} TOPICS</span><span>ONE GOAL</span>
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
          {unitStats.map(unit => (
            <button className={`unit-tile ${unit.color}`} key={unit.id} onClick={() => {
              setExpanded(current => current.includes(unit.id) ? current : [...current, unit.id]);
              document.getElementById(unit.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}>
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
              <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a topic..." aria-label="Search topics" />
              {query && <button onClick={() => setQuery("")} aria-label="Clear search"><X size={15} /></button>}
            </label>
            <button className={`filter-button ${showOnlyRemaining ? "active" : ""}`} onClick={() => setShowOnlyRemaining(v => !v)}>
              {showOnlyRemaining ? "SHOW ALL" : "REMAINING ONLY"}
            </button>
          </div>
        </div>

        <div className="checklist-list">
          {filteredUnits.map(unit => {
            const isExpanded = expanded.includes(unit.id) || query.length > 0 || showOnlyRemaining;
            return (
              <article className={`unit-card ${unit.color}`} id={unit.id} key={unit.id}>
                <button className="unit-card-header" onClick={() => toggleUnit(unit.id)} aria-expanded={isExpanded}>
                  <div className="unit-heading-left">
                    <span className="unit-index">{unit.number}</span>
                    <div><span className="unit-overline">UNIT {unit.number}</span><h3>{unit.title}</h3></div>
                  </div>
                  <div className="unit-heading-right">
                    <span className="unit-completion">{unit.count}<i>/</i>{unit.total} DONE</span>
                    <span className="chevron"><ChevronDown size={20} /></span>
                  </div>
                </button>
                <div className="unit-card-progress"><span style={{ width: `${unit.percent}%` }} /></div>
                {isExpanded && <div className="topic-list">
                  {unit.visibleTopics.map(({ topic, id }, index) => {
                    const checked = completed.includes(id);
                    return (
                      <label className={`topic-row ${checked ? "is-done" : ""}`} key={id}>
                        <input type="checkbox" checked={checked} onChange={() => toggle(id)} />
                        <span className="custom-check"><Check size={15} /></span>
                        <span className="topic-text">{topic}</span>
                        {checked && <span className="done-label">DONE</span>}
                      </label>
                    );
                  })}
                  {unit.visibleTopics.length === 0 && <p className="empty-state">No matching topics in this unit.</p>}
                </div>}
              </article>
            );
          })}
          {filteredUnits.length === 0 && <div className="no-results">NO TOPICS FOUND. TRY ANOTHER SEARCH.</div>}
        </div>
      </section>

      {done === total && <section className="victory-banner"><Trophy size={28} /><div><b>ALL TOPICS COMPLETED!</b><span>That's the checklist cleared. Now go crush that exam.</span></div><Sparkles size={25} /></section>}

      <section className="bottom-tools">
        <div><span className="section-kicker">YOUR DATA, YOUR CONTROL</span><h3>Keep your progress safe.</h3><p>Progress saves automatically in this browser. Export a backup or import it on another device.</p></div>
        <div className="backup-actions">
          <button className="action-button dark-button" onClick={exportProgress}><ArrowDownToLine size={17} /> EXPORT PROGRESS</button>
          <button className="action-button light-button" onClick={() => fileInput.current?.click()}><ArrowUpFromLine size={17} /> IMPORT PROGRESS</button>
          <input ref={fileInput} type="file" accept="application/json,.json" onChange={importProgress} hidden />
          <button className="reset-button" onClick={() => setShowResetDialog(true)}><RotateCcw size={15} /> RESET CHECKLIST</button>
        </div>
      </section>

      <footer className="footer">
        <a className="brand footer-brand" href="#"><span className="brand-mark">SD.</span><span>CHECKLIST<span className="brand-dot">_</span></span></a>
        <span>MADE FOR THE BUILDERS. © {new Date().getFullYear()}</span>
        <span>STAY CURIOUS. KEEP BUILDING.</span>
      </footer>

      {showResetDialog && <div className="modal-backdrop" role="presentation" onMouseDown={e => e.target === e.currentTarget && setShowResetDialog(false)}>
        <div className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="reset-title">
          <div className="modal-icon"><RotateCcw size={23} /></div>
          <h3 id="reset-title">START FRESH?</h3>
          <p>This will clear all {done} completed topics from this browser. Export your progress first if you want a backup.</p>
          <div className="modal-actions">
            <button className="light-button action-button" onClick={() => setShowResetDialog(false)}>CANCEL</button>
            <button className="dark-button action-button" onClick={() => { setCompleted([]); setShowResetDialog(false); }}>YES, RESET</button>
          </div>
        </div>
      </div>}
    </main>
  );
}

createRoot(document.getElementById("root")).render(<React.StrictMode><App /></React.StrictMode>);

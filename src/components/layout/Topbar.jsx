import React from "react";
import { ArrowLeft, Github } from "lucide-react";
import { dashboardHref } from "../../utils/router.js";

export default function Topbar({ showBackToDashboard = false }) {
  return (
    <nav className="topbar">
      <a className="brand" href={dashboardHref()} aria-label="System Design checklist home">
        <span className="brand-mark">SD.</span>
        <span>CHECKLIST<span className="brand-dot">_</span></span>
      </a>
      <div className="topbar-right">
        {showBackToDashboard && (
          <a className="nav-back-pill" href={dashboardHref()}>
            <ArrowLeft size={14} /> CHECKLIST
          </a>
        )}
        <span className="status-pill"><span className="status-dot" /> END-SEM MODE</span>
        <a
          className="github-link"
          href="https://github.com/R-Jhere/system-design-checklist"
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub"
        >
          <Github size={19} />
        </a>
      </div>
    </nav>
  );
}

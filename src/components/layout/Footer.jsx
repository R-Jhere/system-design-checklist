import React from "react";
import { dashboardHref } from "../../utils/router.js";

export default function Footer() {
  return (
    <footer className="footer">
      <a className="brand footer-brand" href={dashboardHref()}>
        <span className="brand-mark">SD.</span>
        <span>CHECKLIST<span className="brand-dot">_</span></span>
      </a>
      <span>MADE FOR THE BUILDERS. © {new Date().getFullYear()}</span>
      <span>STAY CURIOUS. KEEP BUILDING.</span>
    </footer>
  );
}

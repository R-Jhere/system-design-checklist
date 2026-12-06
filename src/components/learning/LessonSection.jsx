import React from "react";

export default function LessonSection({ id, kicker, title, accent = "paper", children }) {
  return (
    <section className={`lesson-card accent-${accent}`} id={id}>
      {(kicker || title) && (
        <header className="lesson-card-header">
          {kicker && <span className="section-kicker">{kicker}</span>}
          {title && <h2>{title}</h2>}
        </header>
      )}
      <div className="lesson-card-body">{children}</div>
    </section>
  );
}

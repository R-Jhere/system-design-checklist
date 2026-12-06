import React, { useState } from "react";
import { ChevronDown, FileQuestion, GraduationCap } from "lucide-react";
import { FormattedText, InlineText } from "../../utils/formatText.jsx";

export default function ExamPrepSection({ practiceQuestions = [], pyqs = [], examAnswers }) {
  const [openHints, setOpenHints] = useState({});

  function toggleHint(idx) {
    setOpenHints((prev) => ({ ...prev, [idx]: !prev[idx] }));
  }

  const hasPractice = practiceQuestions?.length > 0;
  const hasTwoMark = examAnswers?.twoMark?.length > 0;
  const hasFiveMark = Boolean(examAnswers?.fiveMark);
  const hasTenMark = Boolean(examAnswers?.tenMark);

  return (
    <div className="exam-prep-stack">
      {hasPractice && (
        <div className="sub-block">
          <div className="exam-subhead">
            <h3><FileQuestion size={16} /> Syllabus Practice Questions</h3>
            <span className="syllabus-source-pill">Practice Question — Generated From Official Syllabus</span>
          </div>
          <ul className="question-list">
            {practiceQuestions.map((q, idx) => (
              <li className="question-card" key={idx}>
                <div className="question-top">
                  <div className="question-badges">
                    <span className="marks-badge">{q.marks} MARKS</span>
                    {q.difficulty && <span className="q-meta-pill">{q.difficulty.toUpperCase()}</span>}
                    {q.category && <span className="q-meta-pill">{q.category.toUpperCase()}</span>}
                  </div>
                  <span className="q-source-note">{q.sourceLabel || "Practice Question — Generated From Official Syllabus"}</span>
                </div>
                <p className="question-text"><InlineText text={q.question} /></p>
                {q.hint && (
                  <div className="hint-wrap">
                    <button type="button" className="hint-toggle" onClick={() => toggleHint(idx)}>
                      {openHints[idx] ? "HIDE ANSWER OUTLINE" : "SHOW ANSWER OUTLINE"}
                      <ChevronDown size={13} className={openHints[idx] ? "rotated" : ""} />
                    </button>
                    {openHints[idx] && <p className="hint-text"><InlineText text={q.hint} /></p>}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="sub-block">
        <h3><GraduationCap size={16} /> Official Previous-Year Questions (PYQs)</h3>
        {pyqs?.length > 0 ? (
          <ul className="lesson-list">
            {pyqs.map((p, idx) => (
              <li key={idx}>
                {typeof p === "string" ? p : `${p.year ? `[${p.year}] ` : ""}${p.question}${p.source ? ` (${p.source})` : ""}`}
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted-note">
            No official PYQs have been added yet because previous-year question papers are not supplied. All questions above are clearly labelled practice questions derived from the TCS504 syllabus.
          </p>
        )}
      </div>

      {hasTwoMark && (
        <div className="answer-card">
          <div className="answer-card-head">2-MARK SHORT ANSWERS</div>
          <div className="two-mark-list">
            {examAnswers.twoMark.map((item, idx) => (
              <div className="two-mark-item" key={idx}>
                <strong>Q{idx + 1}. <InlineText text={item.question} /></strong>
                <FormattedText text={item.answer} />
              </div>
            ))}
          </div>
        </div>
      )}

      {hasFiveMark && (
        <div className="answer-card">
          <div className="answer-card-head">5-MARK STRUCTURED ANSWER</div>
          <FormattedText text={examAnswers.fiveMark} />
        </div>
      )}

      {hasTenMark && (
        <div className="answer-card">
          <div className="answer-card-head">10-MARK STRUCTURED ANSWER</div>
          <FormattedText text={examAnswers.tenMark} />
        </div>
      )}
    </div>
  );
}

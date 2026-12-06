import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle, ArrowRight, BookOpen, Check, CheckCircle2, Clock,
  Compass, Lightbulb, ListChecks, Sparkles, Target
} from "lucide-react";
import Topbar from "../components/layout/Topbar.jsx";
import Footer from "../components/layout/Footer.jsx";
import MermaidDiagram from "../components/common/MermaidDiagram.jsx";
import CodeBlock from "../components/common/CodeBlock.jsx";
import MultiLangCodeBlock from "../components/common/MultiLangCodeBlock.jsx";
import LessonSection from "../components/learning/LessonSection.jsx";
import BadVsGoodCard from "../components/learning/BadVsGoodCard.jsx";
import { CaseStudyWalkthroughView, WorkedSubCasesView } from "../components/learning/CaseStudyView.jsx";
import ExamPrepSection from "../components/learning/ExamPrepSection.jsx";
import TopicSidebar from "../components/learning/TopicSidebar.jsx";
import TopicNavFooter from "../components/learning/TopicNavFooter.jsx";
import { getAdjacentTopics, getTopicMeta, getUnitById } from "../content/units.js";
import { getCachedTopicContent, hasTopicContent, loadTopicContent } from "../content/topics/index.js";
import { dashboardHref, topicHref, unitHref } from "../utils/router.js";
import { FormattedText, InlineText } from "../utils/formatText.jsx";

export default function TopicPage({ topicId, completed, onToggleTopic }) {
  const meta = getTopicMeta(topicId);
  const unit = meta ? getUnitById(meta.unitId) : null;
  const hasLesson = hasTopicContent(topicId);

  const [content, setContent] = useState(() => getCachedTopicContent(topicId));
  const [loading, setLoading] = useState(() => hasLesson && !getCachedTopicContent(topicId));
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoadError("");

    if (!hasLesson) {
      setContent(null);
      setLoading(false);
      return undefined;
    }

    const cached = getCachedTopicContent(topicId);
    if (cached) {
      setContent(cached);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    loadTopicContent(topicId)
      .then((loaded) => {
        if (!cancelled) {
          setContent(loaded);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError("Could not load this lesson module. Please refresh the page.");
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [topicId, hasLesson]);

  const { prev, next } = getAdjacentTopics(topicId);
  const completedSet = useMemo(() => new Set(completed), [completed]);
  const isDone = completedSet.has(topicId);

  if (!meta || !unit) {
    return (
      <main className="page-shell">
        <Topbar showBackToDashboard />
        <div className="lesson-card">
          <h2>Topic not found</h2>
          <p><a href={dashboardHref()}>Return to checklist</a></p>
        </div>
        <Footer />
      </main>
    );
  }

  const activeContent = content?.id === topicId ? content : getCachedTopicContent(topicId);
  const isLoading = Boolean(hasLesson && !activeContent && !loadError);
  const sec = activeContent?.sections || null;

  const hasIntro = Boolean(sec?.introduction?.summary || sec?.introduction?.learningObjectives?.length || sec?.prerequisites?.length);
  const hasWhyNeeded = Boolean(sec?.whyNeeded?.problem || sec?.whyNeeded?.solution);
  const hasAnalogy = Boolean(sec?.analogy?.story);
  const hasExplanation = Boolean(sec?.simpleExplanation || sec?.formalDefinition);
  const hasHowItWorks = Boolean(sec?.howItWorks?.length);
  const hasDiagrams = Boolean(sec?.diagrams?.length);
  const hasPractical = Boolean(
    sec?.practicalExample?.scenario ||
      sec?.practicalExample?.walkthrough ||
      sec?.practicalExample?.codeExamples?.length ||
      sec?.practicalExample?.multiLangExamples?.length
  );
  const hasBadVsGood = Boolean(sec?.badVsGoodExamples?.length);
  const hasCaseStudy = Boolean(sec?.caseStudyWalkthrough || sec?.workedSubCases?.length);
  const hasRealWorld = Boolean(sec?.realWorldApplications?.length);
  const hasTradeOffs = Boolean(sec?.advantages?.length || sec?.limitations?.length || sec?.tradeOffs?.length || sec?.comparisons?.length);
  const hasMistakes = Boolean(sec?.commonMistakes?.length);
  const hasExamPrep = Boolean(sec?.practiceQuestions?.length || sec?.examAnswers || sec?.pyqs);
  const hasRevision = Boolean(sec?.quickRevision || sec?.references?.length || activeContent?.relatedTopics?.length);

  const sectionLinks = sec
    ? [
        hasIntro && { id: "intro", label: "Introduction & Prerequisites" },
        hasWhyNeeded && { id: "why-needed", label: "Why Do We Need It?" },
        hasAnalogy && { id: "analogy", label: "Real-World Analogy" },
        hasExplanation && { id: "explanation", label: "Simple & Technical Guide" },
        hasHowItWorks && { id: "how-it-works", label: "How It Works" },
        hasDiagrams && { id: "diagrams", label: "Diagrams" },
        hasPractical && { id: "practical", label: "Practical Example" },
        hasBadVsGood && { id: "bad-vs-good", label: "Bad vs Improved Design" },
        hasCaseStudy && { id: "case-study", label: "Worked Walkthrough" },
        hasRealWorld && { id: "real-world", label: "Real-World Usage" },
        hasTradeOffs && { id: "tradeoffs", label: "Pros, Cons & Comparisons" },
        hasMistakes && { id: "mistakes", label: "Common Mistakes" },
        hasExamPrep && { id: "exam-prep", label: "Practice & Exam Answers" },
        hasRevision && { id: "revision", label: "Quick Revision & Refs" }
      ].filter(Boolean)
    : [{ id: "lesson-status", label: "Lesson Status" }];

  return (
    <main className="page-shell">
      <Topbar showBackToDashboard />

      <div className="breadcrumbs" aria-label="Breadcrumb">
        <a href={dashboardHref()}>CHECKLIST</a>
        <span>/</span>
        <a href={unitHref(unit.id)}>UNIT {unit.number}: {unit.title}</a>
        <span>/</span>
        <span>{meta.title}</span>
      </div>

      <header className={`topic-hero ${unit.color}`}>
        <div className="topic-hero-main">
          <div className="topic-meta-pills">
            <span className="meta-chip">UNIT {unit.number} · TOPIC {meta.indexInUnit + 1}/{unit.topics.length}</span>
            {activeContent?.difficulty && <span className="meta-chip">{activeContent.difficulty.toUpperCase()}</span>}
            {activeContent?.estimatedMinutes && (
              <span className="meta-chip"><Clock size={12} /> {activeContent.estimatedMinutes} MIN</span>
            )}
            <span className="meta-chip mono-id">{meta.id}</span>
          </div>
          <h1>{meta.title}</h1>
          {activeContent?.syllabusAlignment?.length > 0 && (
            <div className="syllabus-tags">
              {activeContent.syllabusAlignment.map((item, idx) => (
                <span className="syllabus-tag" key={idx}>TCS504: {item}</span>
              ))}
            </div>
          )}
        </div>
        <div className="topic-hero-actions">
          <button
            type="button"
            className={`status-toggle-btn ${isDone ? "is-done" : ""}`}
            onClick={() => onToggleTopic(topicId)}
          >
            {isDone ? <><Check size={16} /> COMPLETED</> : <><CheckCircle2 size={16} /> MARK COMPLETED</>}
          </button>
        </div>
      </header>

      <div className="topic-layout">
        <div className="topic-main-col">
          {isLoading ? (
            <LessonSection id="lesson-loading" kicker="LOADING" title="Loading Lesson Module">
              <p className="muted-note">Preparing structured notes, diagrams, and exam prep...</p>
            </LessonSection>
          ) : loadError ? (
            <LessonSection id="lesson-error" kicker="ERROR" title="Lesson Load Issue">
              <p className="muted-note">{loadError}</p>
            </LessonSection>
          ) : sec ? (
            <>
              {hasIntro && (
                <LessonSection id="intro" kicker="01 · START HERE" title="Introduction & Prerequisites">
                  {sec.introduction?.summary && <FormattedText text={sec.introduction.summary} />}

                  {sec.introduction?.learningObjectives?.length > 0 && (
                    <div className="callout-box accent-yellow">
                      <strong><Target size={15} /> What You Will Learn</strong>
                      <ul className="lesson-list">
                        {sec.introduction.learningObjectives.map((obj, idx) => <li key={idx}><InlineText text={obj} /></li>)}
                      </ul>
                    </div>
                  )}

                  {sec.prerequisites?.length > 0 && (
                    <div className="sub-block">
                      <h3>Prerequisites</h3>
                      <ul className="lesson-list">
                        {sec.prerequisites.map((req, idx) => (
                          <li key={idx}>
                            {typeof req === "string" ? (
                              <InlineText text={req} />
                            ) : (
                              <><strong>{req.topic}:</strong> <InlineText text={req.reason} /></>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </LessonSection>
              )}

              {hasWhyNeeded && (
                <LessonSection id="why-needed" kicker="02 · THE PROBLEM" title="Why Do We Need It?">
                  {sec.whyNeeded?.problem && (
                    <div className="callout-box accent-pink">
                      <strong><AlertCircle size={15} /> Life Without This Concept</strong>
                      <FormattedText text={sec.whyNeeded.problem} />
                    </div>
                  )}
                  {sec.whyNeeded?.solution && (
                    <div className="callout-box accent-green">
                      <strong><Sparkles size={15} /> How This Concept Solves It</strong>
                      <FormattedText text={sec.whyNeeded.solution} />
                    </div>
                  )}
                </LessonSection>
              )}

              {hasAnalogy && (
                <LessonSection id="analogy" kicker="03 · INTUITION" title={sec.analogy.title || "Understand Through an Analogy"}>
                  <div className="callout-box accent-blue">
                    <strong><Lightbulb size={15} /> Real-World Analogy</strong>
                    <FormattedText text={sec.analogy.story} />
                  </div>
                  {sec.analogy.mapping && (
                    <div className="analogy-mapping">
                      <span className="box-tag">HOW THE ANALOGY MAPS TO ENGINEERING</span>
                      <FormattedText text={sec.analogy.mapping} />
                    </div>
                  )}
                </LessonSection>
              )}

              {hasExplanation && (
                <LessonSection id="explanation" kicker="04 · CORE CONCEPTS" title="Simple Explanation & Technical Definition">
                  {sec.simpleExplanation && (
                    <div className="sub-block">
                      <h3>Step-by-Step Beginner Explanation</h3>
                      <FormattedText text={sec.simpleExplanation} />
                    </div>
                  )}
                  {sec.formalDefinition && (
                    <div className="definition-box">
                      <span className="box-tag">FORMAL TECHNICAL DEFINITION</span>
                      <FormattedText text={sec.formalDefinition} />
                    </div>
                  )}
                </LessonSection>
              )}

              {hasHowItWorks && (
                <LessonSection id="how-it-works" kicker="05 · INTERNALS" title="How It Works Step-by-Step">
                  <ol className="mechanism-steps">
                    {sec.howItWorks.map((item, idx) => (
                      <li className="mechanism-step" key={idx}>
                        <span className="step-num">{String(idx + 1).padStart(2, "0")}</span>
                        <div>
                          <strong><InlineText text={item.step} /></strong>
                          <FormattedText text={item.detail} />
                        </div>
                      </li>
                    ))}
                  </ol>
                </LessonSection>
              )}

              {hasDiagrams && (
                <LessonSection id="diagrams" kicker="06 · VISUAL ARCHITECTURE" title="Architecture & Diagrams">
                  <div className="diagrams-stack">
                    {sec.diagrams.map((diag, idx) => (
                      <MermaidDiagram
                        key={`${topicId}-${idx}`}
                        chart={diag.chart}
                        title={diag.title || `${meta.title} Diagram ${idx + 1}`}
                        caption={diag.caption}
                        walkthrough={diag.walkthrough}
                      />
                    ))}
                  </div>
                </LessonSection>
              )}

              {hasPractical && (
                <LessonSection id="practical" kicker="07 · PRACTICAL EXAMPLE" title="Hands-On Walkthrough">
                  {sec.practicalExample?.scenario && (
                    <div className="sub-block">
                      <h3>Scenario</h3>
                      <FormattedText text={sec.practicalExample.scenario} />
                    </div>
                  )}
                  {sec.practicalExample?.walkthrough && (
                    <div className="sub-block">
                      <h3>Step-by-Step Walkthrough</h3>
                      <FormattedText text={sec.practicalExample.walkthrough} />
                    </div>
                  )}
                  {sec.practicalExample?.multiLangExamples?.map((ex, idx) => (
                    <MultiLangCodeBlock
                      key={`ml-${idx}`}
                      title={ex.title}
                      description={ex.description}
                      languages={ex.languages}
                      languageNote={ex.languageNote}
                    />
                  ))}
                  {sec.practicalExample?.codeExamples?.map((ex, idx) => (
                    <CodeBlock
                      key={idx}
                      title={ex.title}
                      language={ex.language}
                      caption={ex.caption}
                      code={ex.code}
                    />
                  ))}
                </LessonSection>
              )}

              {hasBadVsGood && (
                <LessonSection id="bad-vs-good" kicker="08 · DESIGN REFACTORING" title="Bad Design vs Improved Design">
                  <div className="bvg-stack">
                    {sec.badVsGoodExamples.map((ex, idx) => (
                      <BadVsGoodCard key={idx} item={ex} index={idx} />
                    ))}
                  </div>
                </LessonSection>
              )}

              {hasCaseStudy && (
                <LessonSection id="case-study" kicker="WORKED DESIGN" title="Structured Design Walkthrough">
                  <CaseStudyWalkthroughView walkthrough={sec.caseStudyWalkthrough} />
                  <WorkedSubCasesView cases={sec.workedSubCases} />
                </LessonSection>
              )}

              {hasRealWorld && (
                <LessonSection id="real-world" kicker="09 · IN PRODUCTION" title="Real-World Applications">
                  <div className="component-grid">
                    {sec.realWorldApplications.map((app, idx) => (
                      <div className="component-card" key={idx}>
                        <strong><Compass size={14} /> {app.context}</strong>
                        <p><InlineText text={app.description} /></p>
                      </div>
                    ))}
                  </div>
                </LessonSection>
              )}

              {hasTradeOffs && (
                <LessonSection id="tradeoffs" kicker="10 · ANALYSIS & COMPARISONS" title="Advantages, Limitations & Comparisons">
                  {(sec.advantages?.length > 0 || sec.limitations?.length > 0) && (
                    <div className="pros-cons-grid">
                      {sec.advantages?.length > 0 && (
                        <div className="pros-box">
                          <h3>Advantages</h3>
                          <ul className="lesson-list">
                            {sec.advantages.map((item, idx) => <li key={idx}><InlineText text={item} /></li>)}
                          </ul>
                        </div>
                      )}
                      {sec.limitations?.length > 0 && (
                        <div className="cons-box">
                          <h3>Limitations</h3>
                          <ul className="lesson-list">
                            {sec.limitations.map((item, idx) => <li key={idx}><InlineText text={item} /></li>)}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  {sec.tradeOffs?.length > 0 && (
                    <div className="callout-box accent-yellow">
                      <strong>Engineering Trade-Offs</strong>
                      <ul className="lesson-list">
                        {sec.tradeOffs.map((t, idx) => <li key={idx}><InlineText text={t} /></li>)}
                      </ul>
                    </div>
                  )}

                  {sec.comparisons?.map((table, tIdx) => (
                    <div className="sub-block" key={tIdx}>
                      {table.title && <h3>{table.title}</h3>}
                      <div className="table-scroll">
                        <table className="neo-table">
                          <thead>
                            <tr>
                              {table.headers.map((h, hIdx) => <th key={hIdx}>{h}</th>)}
                            </tr>
                          </thead>
                          <tbody>
                            {table.rows.map((row, rIdx) => (
                              <tr key={rIdx}>
                                {row.map((cell, cIdx) => (
                                  <td key={cIdx}>{cIdx === 0 ? <strong><InlineText text={cell} /></strong> : <InlineText text={cell} />}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </LessonSection>
              )}

              {hasMistakes && (
                <LessonSection id="mistakes" kicker="11 · AVOID THESE" title="Common Student Mistakes">
                  <ul className="mistake-list">
                    {sec.commonMistakes.map((item, idx) => (
                      <li key={idx}>
                        <AlertCircle size={16} />
                        <span><InlineText text={item} /></span>
                      </li>
                    ))}
                  </ul>
                </LessonSection>
              )}

              {hasExamPrep && (
                <LessonSection id="exam-prep" kicker="12 · EXAMINATION PREP" title="Practice Questions & Model Answers">
                  <ExamPrepSection
                    practiceQuestions={sec.practiceQuestions}
                    pyqs={sec.pyqs}
                    examAnswers={sec.examAnswers}
                  />
                </LessonSection>
              )}

              {hasRevision && (
                <LessonSection id="revision" kicker="13 · WRAP-UP" title="Quick Revision & References">
                  {sec.quickRevision?.oneMinuteSummary && (
                    <div className="callout-box accent-yellow">
                      <strong><ListChecks size={15} /> One-Minute Revision Summary</strong>
                      <FormattedText text={sec.quickRevision.oneMinuteSummary} />
                    </div>
                  )}

                  {sec.quickRevision?.keyDefinitions?.length > 0 && (
                    <div className="sub-block">
                      <h3>Important Definitions</h3>
                      <div className="key-def-grid">
                        {sec.quickRevision.keyDefinitions.map((def, idx) => (
                          <div className="key-def-card" key={idx}>
                            <strong>{def.term}</strong>
                            <p><InlineText text={def.definition} /></p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {sec.quickRevision?.keyPoints?.length > 0 && (
                    <div className="sub-block">
                      <h3>Key Takeaways</h3>
                      <ul className="revision-bullets">
                        {sec.quickRevision.keyPoints.map((item, idx) => <li key={idx}><InlineText text={item} /></li>)}
                      </ul>
                    </div>
                  )}

                  {sec.quickRevision?.keyDifferences?.length > 0 && (
                    <div className="sub-block">
                      <h3>Important Differences</h3>
                      <ul className="lesson-list">
                        {sec.quickRevision.keyDifferences.map((item, idx) => <li key={idx}><InlineText text={item} /></li>)}
                      </ul>
                    </div>
                  )}

                  {sec.references?.length > 0 && (
                    <div className="sub-block">
                      <h3>Verified References & Further Reading</h3>
                      <ul className="references-list">
                        {sec.references.map((ref, idx) => (
                          <li key={idx}>
                            <strong>{typeof ref === "string" ? ref : ref.title}</strong>
                            {typeof ref !== "string" && ref.publisher && (
                              <span className="ref-publisher"> — {ref.publisher}</span>
                            )}
                            {typeof ref !== "string" && ref.note && (
                              <p className="ref-note"><InlineText text={ref.note} /></p>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {activeContent?.relatedTopics?.length > 0 && (
                    <div className="sub-block">
                      <h3>Connected Topics</h3>
                      <div className="related-pills">
                        {activeContent.relatedTopics.map((relId) => {
                          const rel = getTopicMeta(relId);
                          if (!rel) return null;
                          return (
                            <a className="related-pill" href={topicHref(rel.id)} key={rel.id}>
                              <span>UNIT {rel.unitNumber}</span>
                              <strong>{rel.title}</strong>
                              <ArrowRight size={13} />
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </LessonSection>
              )}
            </>
          ) : (
            <LessonSection id="lesson-status" kicker="STAGE 2C PENDING" title="Lesson Module Scheduled">
              <div className="callout-box accent-yellow">
                <strong><BookOpen size={15} /> Topic Route & Progress Tracking Active</strong>
                <p>
                  This topic page (<code>{meta.id}</code>) is wired into unit navigation, previous/next paging, and LocalStorage completion tracking. Detailed lesson content will be added in Stage 2C.
                </p>
              </div>
              <p>Explore the three completed Stage 2B pilot lessons to review the full teaching standard:</p>
              <div className="placeholder-actions">
                <a className="action-button dark-button" href={topicHref("unit-1-2")}>
                  PILOT 1: CLEAN CODING <ArrowRight size={14} />
                </a>
                <a className="action-button dark-button" href={topicHref("unit-2-0")}>
                  PILOT 2: SOLID PRINCIPLES <ArrowRight size={14} />
                </a>
                <a className="action-button light-button" href={topicHref("unit-3-4")}>
                  PILOT 3: L4 VS L7 LOAD BALANCING <ArrowRight size={14} />
                </a>
              </div>
            </LessonSection>
          )}

          <TopicNavFooter prev={prev} next={next} unit={unit} />
        </div>

        <TopicSidebar
          unit={unit}
          currentTopicId={topicId}
          completedSet={completedSet}
          sectionLinks={sectionLinks}
        />
      </div>

      <Footer />
    </main>
  );
}

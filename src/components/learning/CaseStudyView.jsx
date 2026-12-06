import React from "react";
import MermaidDiagram from "../common/MermaidDiagram.jsx";
import { FormattedText, InlineText } from "../../utils/formatText.jsx";

function StringList({ title, items }) {
  if (!items?.length) return null;
  return (
    <div className="sub-block">
      <h3>{title}</h3>
      <ul className="lesson-list">
        {items.map((item, idx) => <li key={idx}><InlineText text={item} /></li>)}
      </ul>
    </div>
  );
}

export function CaseStudyWalkthroughView({ walkthrough }) {
  if (!walkthrough) return null;
  const w = walkthrough;

  return (
    <div className="case-study-stack">
      <div className="pros-cons-grid">
        {w.functionalRequirements?.length > 0 && (
          <div className="pros-box">
            <h3>Functional Requirements</h3>
            <ul className="lesson-list">
              {w.functionalRequirements.map((item, idx) => <li key={idx}><InlineText text={item} /></li>)}
            </ul>
          </div>
        )}
        {w.nonFunctionalRequirements?.length > 0 && (
          <div className="callout-box accent-blue">
            <strong>Non-Functional Requirements</strong>
            <ul className="lesson-list">
              {w.nonFunctionalRequirements.map((item, idx) => <li key={idx}><InlineText text={item} /></li>)}
            </ul>
          </div>
        )}
      </div>

      <StringList title="Assumptions & Scope" items={w.assumptionsAndScope} />
      <StringList title="Capacity & Scale Estimation" items={w.capacityEstimation} />

      {w.apiDesign?.length > 0 && (
        <div className="sub-block">
          <h3>API Design</h3>
          <div className="table-scroll">
            <table className="neo-table">
              <thead>
                <tr>
                  <th>Method</th>
                  <th>Endpoint</th>
                  <th>Purpose</th>
                </tr>
              </thead>
              <tbody>
                {w.apiDesign.map((api, idx) => (
                  <tr key={idx}>
                    <td><span className="code-lang-pill">{api.method}</span></td>
                    <td><code className="inline-code">{api.endpoint}</code></td>
                    <td><InlineText text={api.purpose} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {w.databaseSchema?.length > 0 && (
        <div className="sub-block">
          <h3>Database Schema & Entities</h3>
          <div className="table-scroll">
            <table className="neo-table">
              <thead>
                <tr>
                  <th>Entity / Table</th>
                  <th>Key Fields</th>
                  <th>Design Notes</th>
                </tr>
              </thead>
              <tbody>
                {w.databaseSchema.map((row, idx) => (
                  <tr key={idx}>
                    <td><strong>{row.entity}</strong></td>
                    <td><code className="inline-code">{row.fields}</code></td>
                    <td><InlineText text={row.notes} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {w.components?.length > 0 && (
        <div className="sub-block">
          <h3>Core Component Responsibilities</h3>
          <div className="component-grid">
            {w.components.map((comp, idx) => (
              <div className="component-card" key={idx}>
                <strong>{comp.name}</strong>
                <p><InlineText text={comp.responsibility} /></p>
              </div>
            ))}
          </div>
        </div>
      )}

      {w.requestFlows?.length > 0 && (
        <div className="sub-block">
          <h3>End-to-End Request Flows</h3>
          {w.requestFlows.map((flow, idx) => (
            <div className="callout-box accent-yellow" key={idx}>
              <strong>{flow.flowName}</strong>
              <ol className="lesson-list ordered">
                {flow.steps?.map((s, sIdx) => <li key={sIdx}><InlineText text={s} /></li>)}
              </ol>
            </div>
          ))}
        </div>
      )}

      <StringList title="Scaling Strategy" items={w.scalingStrategy} />
      <StringList title="Caching Strategy" items={w.cachingStrategy} />
      <StringList title="Caching & Scaling Strategy" items={w.scalingAndCaching} />
      <StringList title="Failure Handling & Resilience" items={w.failureHandling} />
      <StringList title="Bottlenecks" items={w.bottlenecks} />
      <StringList title="Security & Reliability" items={w.securityAndReliability} />
      <StringList title="Future Improvements" items={w.futureImprovements} />
    </div>
  );
}

export function WorkedSubCasesView({ cases }) {
  if (!cases?.length) return null;

  return (
    <div className="case-study-stack">
      {cases.map((sub, idx) => (
        <article className="bvg-card" key={idx}>
          <div className="bvg-header">
            <span className="bvg-index">WORKED LLD CASE {String(idx + 1).padStart(2, "0")}</span>
            <h3>{sub.title}</h3>
          </div>
          <div className="case-study-stack">
            <StringList title="Core Requirements" items={sub.requirements} />
            <StringList title="Actors & Entities" items={sub.actorsAndEntities} />
            <StringList title="Key Classes & Methods" items={sub.keyClasses} />
            <StringList title="SOLID & Design Patterns Applied" items={sub.patternsAndSolid} />
            {sub.diagram?.chart && (
              <MermaidDiagram
                chart={sub.diagram.chart}
                title={sub.diagram.title || `${sub.title} Diagram`}
                caption={sub.diagram.caption}
                walkthrough={sub.diagram.walkthrough}
              />
            )}
            {sub.flowSummary && (
              <div className="sub-block">
                <h3>Execution Flow</h3>
                <FormattedText text={sub.flowSummary} />
              </div>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}

import { FileText, X, Layers, MapPin, ShieldAlert } from "lucide-react";
import { CASE1_FIR } from "./case1Data";

function CaseDocumentsDrawer({
  isOpen,
  onClose,
  activeTab,
  onTabChange,
  q3Marks,
  sketchState,
  seizureMemo,
  bodyMarks,
  panchanamaText,
  currentQuestionNumber,
}) {
  if (!isOpen) return null;

  return (
    <div className="case-docs-backdrop" onClick={onClose}>
      <aside
        className="case-docs-drawer"
        onClick={(e) => e.stopPropagation()}
        aria-label="Case Documents and Carried Forward Data"
      >
        <div className="case-docs-header">
          <div>
            <span className="quiz-eyebrow">CASE 1 · OFFICIAL RECORDS</span>
            <h3>Case Documents &amp; Carried Forward Data</h3>
          </div>
          <button
            type="button"
            className="case-docs-close"
            onClick={onClose}
            aria-label="Close Case Documents"
          >
            <X size={18} />
          </button>
        </div>

        <div className="case-docs-tabs">
          <button
            type="button"
            className={activeTab === "fir" ? "active" : ""}
            onClick={() => onTabChange("fir")}
          >
            <FileText size={15} />
            Case FIR (FIR Module)
          </button>
          <button
            type="button"
            className={activeTab === "carried" ? "active" : ""}
            onClick={() => onTabChange("carried")}
          >
            <Layers size={15} />
            Data Carried Forward
          </button>
        </div>

        <div className="case-docs-body">
          {activeTab === "fir" ? (
            <div className="fir-doc-sheet">
              <div className="fir-doc-top">
                <strong>{CASE1_FIR.firNumber}</strong>
                <span>{CASE1_FIR.dateTimeRegistered}</span>
              </div>

              <div className="fir-doc-grid">
                <div>
                  <label>Police Station</label>
                  <p>{CASE1_FIR.policeStation}</p>
                </div>
                <div>
                  <label>Sections of Law</label>
                  <p>{CASE1_FIR.sections}</p>
                </div>
                <div>
                  <label>Investigating Officer</label>
                  <p>{CASE1_FIR.investigatingOfficer}</p>
                </div>
                <div>
                  <label>Guard Party Status</label>
                  <p>{CASE1_FIR.guardPartyStatus}</p>
                </div>
              </div>

              <div className="fir-doc-section">
                <h4>
                  <MapPin size={15} /> Place of Occurrence
                </h4>
                <p>{CASE1_FIR.premisesDescription}</p>
              </div>

              <div className="fir-doc-section">
                <h4>Complainant &amp; Deceased Particulars</h4>
                <p>
                  <strong>Complainant:</strong> {CASE1_FIR.complainant.name} (
                  {CASE1_FIR.complainant.relation}) —{" "}
                  {CASE1_FIR.complainant.address}
                </p>
                <p>
                  <strong>Victim:</strong> {CASE1_FIR.victim.name},{" "}
                  {CASE1_FIR.victim.age}, {CASE1_FIR.victim.gender},{" "}
                  {CASE1_FIR.victim.occupation}
                </p>
                <p>
                  <strong>Found by:</strong> {CASE1_FIR.victim.foundBy}
                </p>
                <p>
                  <strong>Location found:</strong>{" "}
                  {CASE1_FIR.victim.locationFound}
                </p>
                <p>
                  <strong>Last contact:</strong> {CASE1_FIR.victim.lastContact}
                </p>
              </div>

              <div className="fir-doc-section">
                <h4>
                  <ShieldAlert size={15} /> First Information Summary
                </h4>
                <p>{CASE1_FIR.firSummary}</p>
              </div>

              <div className="fir-doc-section">
                <h4>Family &amp; Neighbours Named in FIR</h4>
                <ul>
                  {CASE1_FIR.familyAndNeighbours.map((person) => (
                    <li key={person}>{person}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="carried-data-list">
              {currentQuestionNumber < 3 && (
                <p className="carried-empty">
                  As you complete scene marking (Q3), rough sketch (Q5), collection
                  record &amp; seizure memo (Q6/Q8), injury marking (Q10), and SoC
                  panchanama (Q13), your saved exhibits and forms will appear here
                  automatically.
                </p>
              )}

              {q3Marks && q3Marks.length > 0 && (
                <div className="carried-block">
                  <h4>Q3 Scene Marks &amp; Exhibit Numbers ({q3Marks.length})</h4>
                  <div className="carried-mini-table">
                    {q3Marks.map((m) => (
                      <div key={m.id} className="carried-mini-row">
                        <strong>
                          #{m.markNumber}{" "}
                          {m.exhibitNo ? `· ${m.exhibitNo}` : ""}{" "}
                          {m.liftExhibitNo ? `/ ${m.liftExhibitNo}` : ""}
                        </strong>
                        <span>{m.description || "(No description)"}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {sketchState &&
                (sketchState.placedItems?.length > 0 ||
                  sketchState.measurementsText) && (
                  <div className="carried-block">
                    <h4>Q5 Rough Sketch Summary</h4>
                    <p>
                      North marked: {sketchState.northMarked ? "Yes" : "No"} ·{" "}
                      Items positioned: {sketchState.placedItems?.length || 0}
                    </p>
                    {sketchState.measurementsText && (
                      <p className="carried-pre">{sketchState.measurementsText}</p>
                    )}
                  </div>
                )}

              {seizureMemo && seizureMemo.exhibits?.length > 0 && (
                <div className="carried-block">
                  <h4>Q8 Seizure Memo ({seizureMemo.exhibits.length} exhibits)</h4>
                  <div className="carried-mini-table">
                    {seizureMemo.exhibits.map((ex, idx) => (
                      <div key={idx} className="carried-mini-row">
                        <strong>{ex.exhibitNo}</strong>
                        <span>
                          {ex.particulars} — <em>{ex.reason}</em>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {bodyMarks && bodyMarks.length > 0 && (
                <div className="carried-block">
                  <h4>Q10 Injury Cards ({bodyMarks.length})</h4>
                  <div className="carried-mini-table">
                    {bodyMarks.map((bm) => (
                      <div key={bm.id} className="carried-mini-row">
                        <strong>
                          #{bm.markNumber} ({bm.side})
                        </strong>
                        <span>
                          {bm.what} — {bm.where} ({bm.size})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {panchanamaText?.trim() && (
                <div className="carried-block">
                  <h4>Q13 SoC Panchanama Draft</h4>
                  <p className="carried-pre">
                    {panchanamaText.slice(0, 500)}
                    {panchanamaText.length > 500 ? "..." : ""}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

export default CaseDocumentsDrawer;

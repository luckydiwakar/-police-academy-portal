import { useState } from "react";
import {
  MessageSquare,
  Send,
  ShieldAlert,
  Trash2,
  UserCheck,
  FileText,
} from "lucide-react";
import { IDEAL_SEIZURE_MEMO, Q14_ASPECTS } from "./case1Data";
import { mapQ14TextToAspects } from "./quizEvaluator";

const BODY_SCHEMATIC_VIEWS = [
  {
    id: "covered",
    label: "1. As Found (Covered)",
    note: "Body lying on bedroom floor beside the cot, covered with a light-coloured bedsheet placed by mother K. Lakshmi prior to police arrival. Reddish-brown stains visible near edges.",
  },
  {
    id: "uncovered",
    label: "2. Uncovered (Clinical Front)",
    note: "Disarranged clothing; sharp-edged injuries visible on neck and upper chest; scratch marks on forearm; curved patterned bite-mark-like injury on upper shoulder/chest; jewellery present on body.",
  },
  {
    id: "hands",
    label: "3. Hands & Wrists",
    note: "Hair strands clenched inside right fist (forensic expert collects before body movement); broken glass bangle fragments on wrists/floor.",
  },
  {
    id: "back",
    label: "4. Back After Turning",
    note: "Purplish-red post-mortem lividity over dependent back surfaces; rigor mortis noted across jaw, neck, and limb joints.",
  },
];

function BodyOutlineSvg({ side, marks, activeMarkId, onDropMark, onSelectMark }) {
  const handleClick = (e) => {
    if (!onDropMark) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Number((((e.clientX - rect.left) / rect.width) * 100).toFixed(1));
    const y = Number((((e.clientY - rect.top) / rect.height) * 100).toFixed(1));
    onDropMark(side, x, y);
  };

  return (
    <div className="body-outline-card">
      <div className="body-outline-title">
        {side === "front" ? "FRONT OUTLINE" : "BACK OUTLINE"}
      </div>
      <div className="body-svg-stage" onClick={handleClick}>
        <svg viewBox="0 0 200 360" className="body-outline-svg" aria-label={`${side} body outline`}>
          {/* Clean clinical mannequin silhouette */}
          <circle cx="100" cy="36" r="22" fill="#f1f5f9" stroke="#334155" strokeWidth="2" />
          <rect x="91" y="56" width="18" height="16" fill="#f1f5f9" stroke="#334155" strokeWidth="2" />
          {/* Torso */}
          <path
            d="M66 72 L134 72 L142 155 L128 205 L72 205 L58 155 Z"
            fill="#f1f5f9"
            stroke="#334155"
            strokeWidth="2"
          />
          {/* Left & Right Arms + Hands */}
          <path d="M66 74 L42 142 L34 195 L48 198 L58 148 L70 98" fill="#f1f5f9" stroke="#334155" strokeWidth="2" />
          <path d="M134 74 L158 142 L166 195 L152 198 L142 148 L130 98" fill="#f1f5f9" stroke="#334155" strokeWidth="2" />
          {/* Legs */}
          <path d="M74 205 L72 285 L68 345 L88 345 L95 280 L98 205" fill="#f1f5f9" stroke="#334155" strokeWidth="2" />
          <path d="M126 205 L128 285 L132 345 L112 345 L105 280 L102 205" fill="#f1f5f9" stroke="#334155" strokeWidth="2" />
          {/* Subtle region markers (non-leading clinical zones) */}
          <line x1="65" y1="125" x2="135" y2="125" stroke="#cbd5e1" strokeDasharray="3 3" />
          <line x1="68" y1="170" x2="132" y2="170" stroke="#cbd5e1" strokeDasharray="3 3" />
        </svg>

        {marks
          .filter((m) => m.side === side)
          .map((m) => (
            <button
              key={m.id}
              type="button"
              className={`scene-pin ${activeMarkId === m.id ? "active-pin" : ""}`}
              style={{ left: `${m.x}%`, top: `${m.y}%` }}
              onClick={(e) => {
                e.stopPropagation();
                onSelectMark?.(m.id);
              }}
            >
              {m.markNumber}
            </button>
          ))}
      </div>
    </div>
  );
}

export function Q10BodyMarking({
  warningAccepted,
  onAcceptWarning,
  bodyMarks,
  onChangeBodyMarks,
  isSubmitted,
}) {
  const [activeView, setActiveView] = useState("uncovered");
  const [activeMarkId, setActiveMarkId] = useState(bodyMarks[0]?.id || null);

  if (!warningAccepted && !isSubmitted) {
    return (
      <div className="q10-warning-gate">
        <div className="q10-warning-icon">
          <ShieldAlert size={34} />
        </div>
        <h3>Clinical Examination Notice</h3>
        <p>
          You are about to open the inquest body examination screen (mannequin
          clinical diagrams and front/back body outline). No real or graphic
          photographs are displayed. Record all observations strictly in neutral
          language without stating post-mortem or forensic conclusions as fact.
        </p>
        <button
          type="button"
          className="next-question"
          onClick={onAcceptWarning}
        >
          Proceed to Body Examination
        </button>
      </div>
    );
  }

  const activeMark = bodyMarks.find((m) => m.id === activeMarkId) || null;

  const handleDropMark = (side, x, y) => {
    if (isSubmitted) return;
    const nextNumber =
      bodyMarks.length > 0
        ? Math.max(...bodyMarks.map((m) => m.markNumber)) + 1
        : 1;
    const newMark = {
      id: `bm_${nextNumber}_${side}_${x}_${y}`,
      markNumber: nextNumber,
      side,
      x,
      y,
      what: "",
      where: "",
      size: "",
      notable: "",
    };
    onChangeBodyMarks([...bodyMarks, newMark]);
    setActiveMarkId(newMark.id);
  };

  const updateMark = (id, field, val) => {
    onChangeBodyMarks(
      bodyMarks.map((m) => (m.id === id ? { ...m, [field]: val } : m))
    );
  };

  const removeMark = (id) => {
    if (isSubmitted) return;
    const rest = bodyMarks.filter((m) => m.id !== id);
    onChangeBodyMarks(rest);
    if (activeMarkId === id) setActiveMarkId(rest[0]?.id || null);
  };

  const currentViewObj = BODY_SCHEMATIC_VIEWS.find((v) => v.id === activeView);

  return (
    <div className="q10-workspace">
      <div className="q10-view-tabs">
        {BODY_SCHEMATIC_VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            className={activeView === v.id ? "active" : ""}
            onClick={() => setActiveView(v.id)}
          >
            {v.label}
          </button>
        ))}
      </div>

      <div className="q10-view-note">
        <strong>{currentViewObj?.label}:</strong> {currentViewObj?.note}
      </div>

      <div className="q10-split">
        <div className="q10-outlines-pair">
          <BodyOutlineSvg
            side="front"
            marks={bodyMarks}
            activeMarkId={activeMarkId}
            onDropMark={handleDropMark}
            onSelectMark={setActiveMarkId}
          />
          <BodyOutlineSvg
            side="back"
            marks={bodyMarks}
            activeMarkId={activeMarkId}
            onDropMark={handleDropMark}
            onSelectMark={setActiveMarkId}
          />
        </div>

        <aside className="q3-card-panel">
          {activeMark ? (
            <div className="evidence-card-editor">
              <div className="evidence-card-header">
                <span className="pin-badge">
                  Injury / Feature #{activeMark.markNumber} ({activeMark.side})
                </span>
                {!isSubmitted && (
                  <button
                    type="button"
                    className="delete-mark-btn"
                    onClick={() => removeMark(activeMark.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>

              <label className="card-field-label">
                What it is <span>(Neutral words only)</span>
              </label>
              <input
                type="text"
                disabled={isSubmitted}
                value={activeMark.what}
                onChange={(e) =>
                  updateMark(activeMark.id, "what", e.target.value)
                }
                placeholder="e.g. sharp-edged wound, scratch marks, bite-mark-like injury, hair in fist, lividity..."
              />

              <label className="card-field-label">Where on the body</label>
              <input
                type="text"
                disabled={isSubmitted}
                value={activeMark.where}
                onChange={(e) =>
                  updateMark(activeMark.id, "where", e.target.value)
                }
                placeholder="e.g. front of neck, upper chest, right wrist, back..."
              />

              <label className="card-field-label">Approximate size</label>
              <input
                type="text"
                disabled={isSubmitted}
                value={activeMark.size}
                onChange={(e) =>
                  updateMark(activeMark.id, "size", e.target.value)
                }
                placeholder="e.g. 3 cm x 1 cm"
              />

              <label className="card-field-label">Anything notable</label>
              <textarea
                rows={3}
                disabled={isSubmitted}
                value={activeMark.notable}
                onChange={(e) =>
                  updateMark(activeMark.id, "notable", e.target.value)
                }
                placeholder="Neutral observations on clothing, jewellery, rigor, lividity, orientation..."
              />
            </div>
          ) : (
            <div className="evidence-card-empty">
              <UserCheck size={26} />
              <strong>Tap Body Outline to Mark</strong>
              <p>
                Click on the Front or Back outline to place a numbered mark and
                fill in the neutral observation card. Include wounds, scratch
                marks, bite-mark-like injury, hair in fist, broken bangles,
                clothing, lividity, rigor, and property on the body.
              </p>
            </div>
          )}
        </aside>
      </div>

      {bodyMarks.length > 0 && (
        <div className="running-marks-table-wrap">
          <div className="running-table-header">
            <strong>Recorded Injury / Feature Cards ({bodyMarks.length})</strong>
            <span>Carried into Q7 of Inquest Report (Q11)</span>
          </div>
          <div className="table-scroll">
            <table className="soc-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Side</th>
                  <th>What (Neutral)</th>
                  <th>Where</th>
                  <th>Size</th>
                  <th>Notable</th>
                </tr>
              </thead>
              <tbody>
                {bodyMarks.map((bm) => (
                  <tr
                    key={bm.id}
                    className={activeMarkId === bm.id ? "selected-row" : ""}
                    onClick={() => setActiveMarkId(bm.id)}
                  >
                    <td>
                      <strong>#{bm.markNumber}</strong>
                    </td>
                    <td>{bm.side}</td>
                    <td>{bm.what || "—"}</td>
                    <td>{bm.where || "—"}</td>
                    <td>{bm.size || "—"}</td>
                    <td>{bm.notable || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export function Q11InquestReportForm({ form, onChangeForm, isSubmitted }) {
  const update = (field, val) => {
    onChangeForm({ ...form, [field]: val });
  };

  const fields = [
    {
      key: "heading",
      label: "Form Heading & Statutory Authority",
      placeholder: "Investigation under BNSS 194 (note printed form states Sec 174 CrPC)",
      rows: 1,
    },
    {
      key: "q1_panchayatdars",
      label: "Q1. Panchayatdars, Witnesses & Blood Relations Present",
      placeholder: "Names & particulars of independent panchayatdars (women preferred), witnesses and parents",
      rows: 2,
    },
    {
      key: "q2_deceased",
      label: "Q2. Deceased Name, Age, Gender, Occupation, Parentage & Address",
      placeholder: "K. Divya, female, 17, student, D/o K. Srinivasa Rao, H.No. 4-12/3...",
      rows: 2,
    },
    {
      key: "q3_foundDead",
      label: "Q3. By Whom, When & Where Body Was First Found",
      placeholder: "Found dead by mother K. Lakshmi around 10:20 am Sunday in her bedroom...",
      rows: 2,
    },
    {
      key: "q4_lastContact",
      label: "Q4. When & Where Last Seen / Spoken To Alive",
      placeholder: "Last contact: mother's phone call at 8:45 pm Saturday...",
      rows: 1,
    },
    {
      key: "q5_physicalDesc",
      label: "Q5. Height, Complexion & Identification Marks",
      placeholder: "Record physical particulars and identification marks...",
      rows: 2,
    },
    {
      key: "q6_maritalStatus",
      label: "Q6. Marital Status",
      placeholder: "Single",
      rows: 1,
    },
    {
      key: "q7_stateOfBody",
      label: "Q7. State of Body, Injuries, Clothing, Lividity, Rigor & Property (Pre-filled from Q10)",
      placeholder: "Neutral description of each injury, clothing, lividity, rigor, jewellery...",
      rows: 4,
    },
    {
      key: "q8_positionRoom",
      label: "Q8. Room, Position/Orientation of Body, Bedsheet & Nearby Items",
      placeholder: "Bedroom-cum-study, orientation beside cot, bedsheet placed by mother, nearby items...",
      rows: 2,
    },
    {
      key: "q9_apparentCause",
      label: "Q9. Apparent Cause of Death [Critical: State only as apparent; NO rape/sexual assault finding]",
      placeholder: "e.g. Appears to be due to injuries caused by a sharp-edged weapon...",
      rows: 2,
    },
    {
      key: "q10_weapon",
      label: "Q10. Apparent Weapon or Means Used",
      placeholder: "Apparently a sharp-edged weapon",
      rows: 1,
    },
    {
      key: "q11_suspicion",
      label: "Q11. Suspicion [Critical: Record father's suspicion of Ravi as his stated suspicion, NOT police finding]",
      placeholder: "Complainant father states suspicion against Ravi (tenant) citing...",
      rows: 2,
    },
    {
      key: "q12_13_pmDispatch",
      label: "Q12–13. Dispatch for Post-Mortem & Escort Constables",
      placeholder: "Sent for PM to establish cause of death and examine for sexual assault; IO's order; escort PCs named; date & hour of dispatch",
      rows: 2,
    },
    {
      key: "q14_propertyDisposal",
      label: "Q14. Disposal / Particulars",
      placeholder: "Not applicable",
      rows: 1,
    },
    {
      key: "q15_panchayatOpinion",
      label: "Q15. Panchayatdars' Opinion on Apparent Cause & Manner (without naming suspects or motives)",
      placeholder: "Opinion in panchayatdars' own words without naming suspects or motives...",
      rows: 2,
    },
    {
      key: "q16_17_readAndSigned",
      label: "Q16–17. Read Over & Signatures (Panchayatdars & IO)",
      placeholder: "Read over to panchayatdars; signed by concurring panchayatdars and IO",
      rows: 1,
    },
    {
      key: "q18_identityBy",
      label: "Q18. Identity of Body Established By",
      placeholder: "Parents (K. Srinivasa Rao and K. Lakshmi)",
      rows: 1,
    },
    {
      key: "q20_foulPlay",
      label: "Q20. Reasons to Suspect Foul Play",
      placeholder: "Injuries on neck/chest and state of the scene...",
      rows: 2,
    },
    {
      key: "q21_times",
      label: "Q21. Time Inquest Began & Ended",
      placeholder: "Start time, finish time and total duration",
      rows: 1,
    },
  ];

  return (
    <div className="form72-wrap">
      <div className="spec-info-banner">
        <FileText size={17} />
        <p>
          <strong>AP Police Manual Form 72 (Inquest Report):</strong> Q7 is
          pre-populated from your Q10 injury cards. Keep all wording neutral and
          distinguish witness suspicion from police findings.
        </p>
      </div>

      <div className="form72-grid">
        {fields.map((f) => (
          <div key={f.key} className="form72-field">
            <label className="card-field-label">{f.label}</label>
            <textarea
              rows={f.rows}
              disabled={isSubmitted}
              value={form?.[f.key] || ""}
              onChange={(e) => update(f.key, e.target.value)}
              placeholder={f.placeholder}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

// Q14 Interactive Conclusions + 12-Aspect Dialogue (Pages 20-24)
export function Q14ConclusionsDialogue({
  dialogueState,
  onChangeDialogue,
  isSubmitted,
}) {
  const [replyInput, setReplyInput] = useState("");
  const state = dialogueState || {
    phase: "initial", // "initial" | "dialogue" | "closing" | "ready"
    initialAnswer: "",
    pendingPrompts: [],
    currentPromptIdx: 0,
    turns: [],
    spBrief: "",
  };

  const handleStartDialogue = () => {
    if (!state.initialAnswer.trim()) return;
    const mapped = mapQ14TextToAspects(state.initialAnswer);

    // Build ordered queue of neutral open prompts (uncovered first, then weak follow-ups)
    const queue = [];
    for (const id of mapped.uncovered) {
      const asp = Q14_ASPECTS.find((a) => a.id === id);
      if (asp) {
        queue.push({
          aspectId: asp.id,
          label: asp.label,
          question: asp.openingQuestion,
        });
      }
    }
    for (const id of mapped.weak) {
      const asp = Q14_ASPECTS.find((a) => a.id === id);
      if (asp) {
        queue.push({
          aspectId: asp.id,
          label: asp.label,
          question: asp.followUpQuestion,
        });
      }
    }

    // Always ensure critical follow-ups on suspect & consent/FIR if not already queued
    if (!queue.some((q) => q.aspectId === "suspect")) {
      const sAsp = Q14_ASPECTS.find((a) => a.id === "suspect");
      queue.push({
        aspectId: "suspect",
        label: sAsp.label,
        question: sAsp.followUpQuestion,
      });
    }
    if (!queue.some((q) => q.aspectId === "limits")) {
      const lAsp = Q14_ASPECTS.find((a) => a.id === "limits");
      queue.push({
        aspectId: "limits",
        label: lAsp.label,
        question: lAsp.followUpQuestion,
      });
    }

    onChangeDialogue({
      ...state,
      phase: queue.length > 0 ? "dialogue" : "closing",
      pendingPrompts: queue,
      currentPromptIdx: 0,
    });
  };

  const handleSendTurn = () => {
    if (!replyInput.trim()) return;
    const currentPrompt = state.pendingPrompts[state.currentPromptIdx];
    const nextTurns = [
      ...state.turns,
      {
        aspectId: currentPrompt.aspectId,
        label: currentPrompt.label,
        question: currentPrompt.question,
        answer: replyInput.trim(),
      },
    ];
    setReplyInput("");

    const nextIdx = state.currentPromptIdx + 1;
    if (nextIdx < state.pendingPrompts.length) {
      onChangeDialogue({
        ...state,
        turns: nextTurns,
        currentPromptIdx: nextIdx,
      });
    } else {
      onChangeDialogue({
        ...state,
        turns: nextTurns,
        phase: "closing",
      });
    }
  };

  const currentPrompt = state.pendingPrompts[state.currentPromptIdx];

  return (
    <div className="q14-dialogue-wrap">
      <label className="answer-label">
        Initial Analysis: Conclusions, Observations &amp; What Cannot Yet Be Concluded{" "}
        <span>* Required</span>
      </label>
      <textarea
        className="written-answer"
        rows={6}
        disabled={isSubmitted || state.phase !== "initial"}
        value={state.initialAnswer}
        onChange={(e) =>
          onChangeDialogue({ ...state, initialAnswer: e.target.value })
        }
        placeholder="State what conclusions you draw, which exact observation each rests on, and what cannot yet be concluded..."
      />

      {state.phase === "initial" && !isSubmitted && (
        <div className="q14-phase-actions">
          <button
            type="button"
            className="btn-secondary-sm"
            disabled={!state.initialAnswer.trim()}
            onClick={handleStartDialogue}
          >
            <MessageSquare size={15} /> Begin Aspect-by-Aspect Dialogue
          </button>
        </div>
      )}

      {state.phase !== "initial" && (
        <div className="q14-chat-box">
          <div className="q14-chat-header">
            <MessageSquare size={16} />
            <strong>Structured Scene Review Dialogue</strong>
            <span>
              Neutral questioning — no facts revealed, no hints given
            </span>
          </div>

          <div className="q14-chat-history">
            {state.turns.map((t, idx) => (
              <div key={idx} className="q14-turn">
                <div className="q14-ai-msg">
                  <strong>Question ({t.label}):</strong> {t.question}
                </div>
                <div className="q14-user-msg">
                  <strong>Your Response:</strong> {t.answer}
                </div>
              </div>
            ))}

            {state.phase === "dialogue" && currentPrompt && !isSubmitted && (
              <div className="q14-active-prompt">
                <div className="q14-ai-msg">
                  <strong>
                    Follow-up ({state.currentPromptIdx + 1}/
                    {state.pendingPrompts.length} — {currentPrompt.label}):
                  </strong>{" "}
                  {currentPrompt.question}
                </div>
                <div className="q14-reply-row">
                  <textarea
                    rows={3}
                    value={replyInput}
                    onChange={(e) => setReplyInput(e.target.value)}
                    placeholder="Respond tying your view to specific scene observations..."
                  />
                  <div className="q14-reply-buttons">
                    <button
                      type="button"
                      className="next-question"
                      disabled={!replyInput.trim()}
                      onClick={handleSendTurn}
                    >
                      <Send size={15} /> Send Response
                    </button>
                    <button
                      type="button"
                      className="previous-question"
                      onClick={() =>
                        onChangeDialogue({ ...state, phase: "closing" })
                      }
                    >
                      Proceed to SP Brief
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {(state.phase === "closing" || state.phase === "ready" || isSubmitted) && (
            <div className="q14-closing-box">
              <label className="card-field-label">
                Closing Question — Brief your SP in three lines: what you know,
                what you suspect, what you will do first
              </label>
              <textarea
                rows={4}
                disabled={isSubmitted}
                value={state.spBrief}
                onChange={(e) =>
                  onChangeDialogue({
                    ...state,
                    spBrief: e.target.value,
                    phase: "ready",
                  })
                }
                placeholder="Line 1 (Known): ...&#10;Line 2 (Suspected): ...&#10;Line 3 (First action): ..."
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Q16 Letter of Advice to the FSL + Ideal Seizure Memo Reference (Pages 25-26)
export function Q16LetterOfAdvice({ letter, onChangeLetter, isSubmitted }) {
  const [showMemoRef, setShowMemoRef] = useState(true);

  const l = letter || {
    fromField: "",
    toField: "",
    referenceField: "",
    briefFacts: "",
    exhibitQuestions: {},
    referenceAndControls: "",
    specimenSeal: "",
    carrierAndCustody: "",
    signatureAndForwarding: "",
    priorityNote: "",
    confirmExhibitMatch: false,
    markedUrgent: false,
  };

  const update = (field, val) => {
    onChangeLetter({ ...l, [field]: val });
  };

  const updateExhibitQ = (exNo, val) => {
    onChangeLetter({
      ...l,
      exhibitQuestions: {
        ...(l.exhibitQuestions || {}),
        [exNo]: val,
      },
    });
  };

  return (
    <div className="q16-wrap">
      <div className="q16-memo-toggle-bar">
        <span>
          Standard Ideal Seizure Memo (common exhibit baseline for everyone)
        </span>
        <button
          type="button"
          className="btn-secondary-sm"
          onClick={() => setShowMemoRef((v) => !v)}
        >
          {showMemoRef ? "Hide Ideal Seizure Memo" : "Show Ideal Seizure Memo"}
        </button>
      </div>

      {showMemoRef && (
        <div className="ideal-memo-ref-box">
          <div className="ideal-memo-meta">
            <span>
              <strong>PS:</strong> {IDEAL_SEIZURE_MEMO.policeStation}
            </span>
            <span>
              <strong>Crime No.:</strong> {IDEAL_SEIZURE_MEMO.crimeNumber}
            </span>
            <span>
              <strong>Sections:</strong> {IDEAL_SEIZURE_MEMO.sections}
            </span>
            <span>
              <strong>Place:</strong> {IDEAL_SEIZURE_MEMO.placeOfSeizure}
            </span>
          </div>
          <div className="table-scroll">
            <table className="soc-table">
              <thead>
                <tr>
                  <th>Exhibit</th>
                  <th>Particulars</th>
                  <th>Seized From</th>
                  <th>Packed In</th>
                  <th>Reason</th>
                </tr>
              </thead>
              <tbody>
                {IDEAL_SEIZURE_MEMO.exhibits.map((ex) => (
                  <tr key={ex.exhibitNo}>
                    <td>
                      <strong>{ex.exhibitNo}</strong>
                    </td>
                    <td>{ex.particulars}</td>
                    <td>{ex.seizedFrom}</td>
                    <td>{ex.packedIn}</td>
                    <td>{ex.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="q16-form-box">
        <h4>Letter of Advice to the Forensic Science Laboratory</h4>

        <div className="memo-header-grid">
          <div>
            <label className="card-field-label">
              From (IO &amp; Police Station)
            </label>
            <input
              type="text"
              disabled={isSubmitted}
              value={l.fromField}
              onChange={(e) => update("fromField", e.target.value)}
              placeholder="Inspector (SHO), Ramapuram Town Police Station"
            />
          </div>
          <div>
            <label className="card-field-label">To</label>
            <input
              type="text"
              disabled={isSubmitted}
              value={l.toField}
              onChange={(e) => update("toField", e.target.value)}
              placeholder="The Director, Forensic Science Laboratory"
            />
          </div>
          <div className="memo-full-span">
            <label className="card-field-label">
              Reference (Crime Number, Sections &amp; Date)
            </label>
            <input
              type="text"
              disabled={isSubmitted}
              value={l.referenceField}
              onChange={(e) => update("referenceField", e.target.value)}
              placeholder="Cr. No. 142/2026 u/s BNS 103(1), 332(a), 74; POCSO 7 r/w 8..."
            />
          </div>
        </div>

        <label className="card-field-label">
          Brief Facts (written neutrally, no unconfirmed conclusions)
        </label>
        <textarea
          rows={3}
          disabled={isSubmitted}
          value={l.briefFacts}
          onChange={(e) => update("briefFacts", e.target.value)}
          placeholder="Neutral summary of facts observed..."
        />

        <label className="card-field-label">
          List of Exhibits &amp; Specific Examination Requested for Each{" "}
          <span>
            ([Critical] Avoid generic &quot;examine and report&quot;)
          </span>
        </label>
        <div className="table-scroll">
          <table className="soc-table q16-exhibits-table">
            <thead>
              <tr>
                <th>Exhibit</th>
                <th>Description &amp; Packing (from Seizure Memo)</th>
                <th>Specific Examination Requested</th>
              </tr>
            </thead>
            <tbody>
              {IDEAL_SEIZURE_MEMO.exhibits.map((ex) => (
                <tr key={ex.exhibitNo}>
                  <td>
                    <strong>{ex.exhibitNo}</strong>
                  </td>
                  <td>
                    <div>{ex.particulars}</div>
                    <small>
                      {ex.seizedFrom} · {ex.packedIn}
                    </small>
                  </td>
                  <td>
                    <textarea
                      rows={2}
                      disabled={isSubmitted}
                      value={l.exhibitQuestions?.[ex.exhibitNo] || ""}
                      onChange={(e) =>
                        updateExhibitQ(ex.exhibitNo, e.target.value)
                      }
                      placeholder="Write the exact forensic question for this exhibit..."
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <label className="card-field-label">
          Reference &amp; Control Samples Sent or To Follow
        </label>
        <textarea
          rows={2}
          disabled={isSubmitted}
          value={l.referenceAndControls}
          onChange={(e) => update("referenceAndControls", e.target.value)}
          placeholder="Control samples sent with stains; DNA profiles kept for suspects; victim PM blood & elimination samples (family & entrants) to follow..."
        />

        <div className="memo-header-grid">
          <div>
            <label className="card-field-label">Specimen Seal Impression</label>
            <input
              type="text"
              disabled={isSubmitted}
              value={l.specimenSeal}
              onChange={(e) => update("specimenSeal", e.target.value)}
              placeholder="Specimen seal impression enclosed / details"
            />
          </div>
          <div>
            <label className="card-field-label">
              Person Carrying Exhibits &amp; Chain of Custody
            </label>
            <input
              type="text"
              disabled={isSubmitted}
              value={l.carrierAndCustody}
              onChange={(e) => update("carrierAndCustody", e.target.value)}
              placeholder="Escort PC name/number & chain of custody log"
            />
          </div>
          <div>
            <label className="card-field-label">
              IO Signature &amp; Forwarded Through
            </label>
            <input
              type="text"
              disabled={isSubmitted}
              value={l.signatureAndForwarding}
              onChange={(e) => update("signatureAndForwarding", e.target.value)}
              placeholder="Signed by IO; forwarded through court/authority"
            />
          </div>
          <div>
            <label className="card-field-label">Urgency / Priority Marking</label>
            <input
              type="text"
              disabled={isSubmitted}
              value={l.priorityNote}
              onChange={(e) => update("priorityNote", e.target.value)}
              placeholder="URGENT — Murder & POCSO case"
            />
          </div>
        </div>

        <div className="q16-confirm-checks">
          <label className="action-check-row">
            <input
              type="checkbox"
              disabled={isSubmitted}
              checked={Boolean(l.confirmExhibitMatch)}
              onChange={(e) => update("confirmExhibitMatch", e.target.checked)}
            />
            <span>
              Confirmed: exhibit numbers, descriptions, and seals match the
              seizure memo exactly.
            </span>
          </label>
          <label className="action-check-row">
            <input
              type="checkbox"
              disabled={isSubmitted}
              checked={Boolean(l.markedUrgent)}
              onChange={(e) => update("markedUrgent", e.target.checked)}
            />
            <span>Marked Urgent: Murder &amp; POCSO case.</span>
          </label>
        </div>
      </div>
    </div>
  );
}

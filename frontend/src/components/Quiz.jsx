import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  XCircle,
  RotateCcw,
  Trophy,
  ClipboardList,
  Clock,
  ShieldCheck,
  AlertTriangle,
  FileText,
  FolderOpen,
  Layers,
  Eye,
} from "lucide-react";
import {
  QUESTIONS,
  SCENE_AREAS,
  STAGES,
} from "./quiz/case1Data";
import {
  buildInitialForm72,
  buildInitialQ6Rows,
  buildInitialSeizureMemo,
  computeStageResults,
  evaluateChoiceOrShortQuestion,
  evaluateFreeTextQuestion,
  evaluateQ10BodyMarks,
  evaluateQ11Form72,
  evaluateQ14Dialogue,
  evaluateQ16LetterOfAdvice,
  evaluateQ3Marks,
  evaluateQ5Sketch,
  evaluateQ6Collection,
  evaluateQ7SubQuestions,
} from "./quiz/quizEvaluator";
import CaseDocumentsDrawer from "./quiz/CaseDocumentsDrawer";
import {
  Q2FrontHousePreview,
  Q3SceneWorkspace,
  Q5RoughSketch,
} from "./quiz/SceneMarkAndSketch";
import {
  Q6CollectionRecord,
  Q7SeizureProcedure,
  Q8SeizureMemoReview,
} from "./quiz/CollectionAndMemoStages";
import {
  Q10BodyMarking,
  Q11InquestReportForm,
  Q14ConclusionsDialogue,
  Q16LetterOfAdvice,
} from "./quiz/InquestAndAdviceStages";
import "./Quiz.css";

const STORAGE_KEY = "svpnpa_case1_soc_quiz_v1";

function normalizeSocChoiceOptions(options) {
  if (!Array.isArray(options)) return [];
  return options
    .map((opt) => {
      if (opt && typeof opt === "object") {
        const label = String(opt.label ?? opt.value ?? "").trim();
        const value = String(opt.value ?? opt.label ?? "").trim();
        return {
          value: value || label,
          label: label || value,
          hint: String(opt.hint ?? "").trim(),
        };
      }
      const text = String(opt || "").trim();
      return { value: text, label: text, hint: "" };
    })
    .filter((opt) => opt.value && opt.label);
}

function buildActiveSocQuestions(assessmentData) {
  const dbQuestions = assessmentData?.questions;
  if (!Array.isArray(dbQuestions) || dbQuestions.length === 0) {
    return QUESTIONS;
  }

  const builtInMap = new Map(QUESTIONS.map((q) => [q.id, q]));

  return dbQuestions.map((dbQ, idx) => {
    const qId = String(dbQ.questionId || `Q${idx + 1}`);
    const baseQ = builtInMap.get(qId);
    const answerType = String(
      dbQ.questionType || baseQ?.answerType || "free_text"
    ).trim();

    return {
      id: qId,
      number: idx + 1,
      stageId: Number(dbQ.stageId) || baseQ?.stageId || 1,
      stageTitle: String(
        dbQ.stageName || baseQ?.stageTitle || "Investigation Stage"
      ),
      title: String(dbQ.title || baseQ?.title || dbQ.label || qId),
      answerType,
      probationerSees:
        dbQ.probationerSees !== undefined && dbQ.probationerSees !== ""
          ? dbQ.probationerSees
          : baseQ?.probationerSees || "",
      questionText: String(dbQ.prompt || baseQ?.questionText || ""),
      dataCarriedForward:
        dbQ.dataCarriedForward !== undefined && dbQ.dataCarriedForward !== ""
          ? dbQ.dataCarriedForward
          : baseQ?.dataCarriedForward || "",
      noteOnScreen:
        dbQ.noteOnScreen !== undefined && dbQ.noteOnScreen !== ""
          ? dbQ.noteOnScreen
          : baseQ?.noteOnScreen || "",
      placeholder: String(dbQ.placeholder || "Type your answer..."),
      options: normalizeSocChoiceOptions(dbQ.options),
      correctAnswer: String(dbQ.correctAnswer || ""),
      idealPoints:
        Array.isArray(dbQ.idealPoints) && dbQ.idealPoints.length > 0
          ? dbQ.idealPoints
          : baseQ?.idealPoints || [],
      subQuestions:
        Array.isArray(dbQ.subQuestions) && dbQ.subQuestions.length > 0
          ? dbQ.subQuestions
          : baseQ?.subQuestions || [],
    };
  });
}

function buildActiveSocStages(activeQuestions) {
  const stageFallbackTitles = new Map(STAGES.map((s) => [s.id, s.title]));
  const grouped = new Map();

  for (const q of activeQuestions) {
    const sId = Number(q.stageId) || 1;
    if (!grouped.has(sId)) {
      grouped.set(sId, {
        id: sId,
        title:
          q.stageTitle ||
          stageFallbackTitles.get(sId) ||
          `Stage ${sId}`,
        questions: [],
      });
    }
    grouped.get(sId).questions.push(q.id);
  }

  return Array.from(grouped.values()).sort((a, b) => a.id - b.id);
}

function getInitialQuizState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }

  return {
    currentQuestionIdx: 0,
    freeTextAnswers: {},
    q3Marks: [],
    nextExhibitSeq: 1,
    visitedAreas: ["bedroom"],
    q5Sketch: null,
    q6Rows: null,
    q6Checklist: {
      photoBefore: false,
      printsFirst: false,
      freshGloves: false,
    },
    q7Answers: {},
    q8Memo: null,
    q10WarningAccepted: false,
    q10BodyMarks: [],
    q11Form: null,
    q14Dialogue: null,
    q16Letter: null,
    checkedQuestions: {},
    evaluations: {},
    submittedAll: false,
    elapsedSeconds: 0,
  };
}

function Quiz({ onBack, onComplete, onWatchTrainingVideo, assessmentData }) {
  const [state, setState] = useState(getInitialQuizState);
  const [error, setError] = useState("");
  const [unvisitedWarning, setUnvisitedWarning] = useState(null);
  const [docsOpen, setDocsOpen] = useState(false);
  const [docsTab, setDocsTab] = useState("fir");
  const [showQ4SceneRef, setShowQ4SceneRef] = useState(false);

  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // Autosave progress & mark timestamps cleanly
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  // Elapsed assessment clock (non-blocking)
  useEffect(() => {
    if (state.submittedAll) return undefined;
    const interval = setInterval(() => {
      setState((prev) => ({
        ...prev,
        elapsedSeconds: (prev.elapsedSeconds || 0) + 1,
      }));
    }, 1000);
    return () => clearInterval(interval);
  }, [state.submittedAll]);

  // Discourage accidental browser-back navigation while quiz is in progress
  useEffect(() => {
    if (state.submittedAll) return undefined;
    window.history.pushState({ quiz: true }, "");

    const handlePopState = () => {
      window.history.pushState({ quiz: true }, "");
      setError(
        "Please use the Back to Training button to leave the assessment."
      );
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [state.submittedAll]);

  const activeQuestions = useMemo(
    () => buildActiveSocQuestions(assessmentData),
    [assessmentData]
  );
  const activeStages = useMemo(
    () => buildActiveSocStages(activeQuestions),
    [activeQuestions]
  );
  const assessmentTitle =
    assessmentData?.assessmentName || "SOC Module — Case 1 Assessment";
  const passingPct = Number(assessmentData?.passingPercentage) || 60;

  const totalQuestions = activeQuestions.length;
  const currentIdx = Math.min(
    state.currentQuestionIdx || 0,
    Math.max(0, totalQuestions - 1)
  );
  const question = activeQuestions[currentIdx];

  // Derived carried-forward defaults when entering Q6, Q8, or Q11 for the first time
  const activeQ6Rows = useMemo(() => {
    if (Array.isArray(state.q6Rows)) return state.q6Rows;
    return buildInitialQ6Rows(state.q3Marks);
  }, [state.q6Rows, state.q3Marks]);

  const activeQ8Memo = useMemo(() => {
    if (state.q8Memo) return state.q8Memo;
    return buildInitialSeizureMemo(activeQ6Rows);
  }, [state.q8Memo, activeQ6Rows]);

  const activeQ11Form = useMemo(() => {
    if (state.q11Form) return state.q11Form;
    return buildInitialForm72(state.q10BodyMarks);
  }, [state.q11Form, state.q10BodyMarks]);

  const stageResults = useMemo(
    () => computeStageResults(state.evaluations, activeStages),
    [state.evaluations, activeStages]
  );

  const passedStagesCount = stageResults.filter((s) => s.passed).length;
  const passedQuestionsCount = activeQuestions.filter(
    (q) => state.evaluations[q.id]?.passed
  ).length;
  const overallPercentage =
    totalQuestions > 0
      ? Math.round((passedQuestionsCount / totalQuestions) * 100)
      : 0;
  const overallPassed =
    passedStagesCount === activeStages.length && overallPercentage >= passingPct;

  useEffect(() => {
    if (!state.submittedAll) return;
    onCompleteRef.current?.({
      assessmentName: assessmentTitle,
      total: totalQuestions,
      correct: passedQuestionsCount,
      wrong: totalQuestions - passedQuestionsCount,
      unanswered: 0,
      percentage: overallPercentage,
      passed: overallPassed,
      stagesPassed: passedStagesCount,
      totalStages: activeStages.length,
    });
  }, [
    state.submittedAll,
    assessmentTitle,
    totalQuestions,
    passedQuestionsCount,
    overallPercentage,
    overallPassed,
    passedStagesCount,
    activeStages.length,
  ]);

  const formatElapsed = (seconds) => {
    const mins = Math.floor((seconds || 0) / 60);
    const secs = (seconds || 0) % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(
      2,
      "0"
    )}`;
  };

  const handleNextQuestion = (bypassUnvisited = false) => {
    setError("");
    setUnvisitedWarning(null);

    const advanceWith = (extraUpdates = {}) => {
      const isLast = currentIdx >= totalQuestions - 1;
      setState((prev) => ({
        ...prev,
        ...extraUpdates,
        checkedQuestions: { ...prev.checkedQuestions, [question.id]: true },
        currentQuestionIdx: isLast
          ? currentIdx
          : currentIdx + 1,
        submittedAll: isLast ? true : prev.submittedAll,
      }));
      window.scrollTo({ top: 0, behavior: "smooth" });
    };

    if (
      question.answerType === "free_text" ||
      question.answerType === "panchanama" ||
      question.answerType === "descriptive"
    ) {
      const text = state.freeTextAnswers[question.id] || "";
      if (!text.trim()) {
        setError("Please type your response before continuing.");
        return;
      }

      const evaluation = evaluateFreeTextQuestion(question, text, {
        enforceNeutral: question.id === "Q13",
        q13ConsistencyCheck:
          question.id === "Q13"
            ? { seizureMemo: activeQ8Memo, sketchState: state.q5Sketch }
            : null,
      });

      advanceWith({
        evaluations: { ...state.evaluations, [question.id]: evaluation },
      });
      return;
    }

    if (
      question.answerType === "choice" ||
      question.answerType === "mcq" ||
      question.answerType === "bns-input"
    ) {
      const val = String(state.freeTextAnswers[question.id] || "").trim();
      if (!val) {
        setError(
          question.answerType === "bns-input"
            ? "Please enter your answer before continuing."
            : "Please select an option before continuing."
        );
        return;
      }
      const evaluation = evaluateChoiceOrShortQuestion(question, val);
      advanceWith({
        evaluations: { ...state.evaluations, [question.id]: evaluation },
      });
      return;
    }

    if (question.id === "Q3" || question.answerType === "scene_marking") {
      if (state.q3Marks.length === 0) {
        setError(
          "Please mark at least one item in the scene and fill in its card before continuing."
        );
        return;
      }

      const unvisited = SCENE_AREAS.filter(
        (a) => !(state.visitedAreas || []).includes(a.id)
      );
      if (unvisited.length > 0 && !bypassUnvisited) {
        setUnvisitedWarning(unvisited.map((a) => a.name));
        return;
      }

      const evaluation = evaluateQ3Marks(state.q3Marks);
      advanceWith({
        q6Rows: state.checkedQuestions.Q6
          ? state.q6Rows
          : buildInitialQ6Rows(state.q3Marks),
        evaluations: { ...state.evaluations, Q3: evaluation },
      });
      return;
    }

    if (question.id === "Q5" || question.answerType === "rough_sketch") {
      const evaluation = evaluateQ5Sketch(state.q5Sketch, state.q3Marks);
      advanceWith({
        evaluations: { ...state.evaluations, [question.id]: evaluation },
      });
      return;
    }

    if (question.id === "Q6" || question.answerType === "collection_table") {
      const evaluation = evaluateQ6Collection(activeQ6Rows, state.q6Checklist);
      advanceWith({
        q6Rows: activeQ6Rows,
        q8Memo: state.checkedQuestions.Q8
          ? state.q8Memo
          : buildInitialSeizureMemo(activeQ6Rows),
        evaluations: { ...state.evaluations, [question.id]: evaluation },
      });
      return;
    }

    if (question.id === "Q7" || question.answerType === "sub_questions") {
      const anyFilled = Object.values(state.q7Answers || {}).some((v) =>
        String(v || "").trim()
      );
      if (!anyFilled) {
        setError("Please answer the sub-questions before continuing.");
        return;
      }
      const evaluation = evaluateQ7SubQuestions(question, state.q7Answers);
      advanceWith({
        evaluations: { ...state.evaluations, [question.id]: evaluation },
      });
      return;
    }

    if (question.id === "Q8" || question.answerType === "seizure_memo_review") {
      const evaluation = {
        questionId: question.id,
        answered: true,
        pointsCovered: [
          {
            id: "q8_confirmed",
            text: `Seizure memo confirmed (${activeQ8Memo.correctionsCount || 0
              } edit(s) recorded).`,
          },
        ],
        pointsMissed: [],
        criticalViolations: [],
        extraFlaggedToFaculty: [],
        passed: true,
        scorePercent: 100,
      };
      advanceWith({
        q8Memo: activeQ8Memo,
        evaluations: { ...state.evaluations, [question.id]: evaluation },
      });
      return;
    }

    if (question.id === "Q10" || question.answerType === "body_marking") {
      if (!state.q10WarningAccepted) {
        setError("Please acknowledge the clinical examination notice first.");
        return;
      }
      if (state.q10BodyMarks.length === 0) {
        setError(
          "Please tap the front or back body outline to mark observed features/injuries."
        );
        return;
      }
      const evaluation = evaluateQ10BodyMarks(state.q10BodyMarks);
      advanceWith({
        q11Form: state.checkedQuestions.Q11
          ? state.q11Form
          : buildInitialForm72(state.q10BodyMarks),
        evaluations: { ...state.evaluations, [question.id]: evaluation },
      });
      return;
    }

    if (question.id === "Q11" || question.answerType === "inquest_form") {
      const evaluation = evaluateQ11Form72(activeQ11Form);
      advanceWith({
        q11Form: activeQ11Form,
        evaluations: { ...state.evaluations, [question.id]: evaluation },
      });
      return;
    }

    if (question.id === "Q14" || question.answerType === "dialogue") {
      const d = state.q14Dialogue;
      if (!d?.initialAnswer?.trim()) {
        setError("Please enter your initial conclusions first.");
        return;
      }
      const evaluation = evaluateQ14Dialogue(d);
      advanceWith({
        evaluations: { ...state.evaluations, [question.id]: evaluation },
      });
      return;
    }

    if (question.id === "Q16" || question.answerType === "letter_of_advice") {
      const evaluation = evaluateQ16LetterOfAdvice(state.q16Letter);
      advanceWith({
        evaluations: { ...state.evaluations, [question.id]: evaluation },
      });
      return;
    }

    // Fallback for any other custom interactive type
    advanceWith({
      evaluations: {
        ...state.evaluations,
        [question.id]: {
          questionId: question.id,
          answered: true,
          pointsCovered: [],
          pointsMissed: [],
          criticalViolations: [],
          extraFlaggedToFaculty: [],
          passed: true,
          scorePercent: 100,
        },
      },
    });
  };

  const goPrevious = () => {
    setError("");
    setUnvisitedWarning(null);
    if (currentIdx > 0) {
      setState((prev) => ({
        ...prev,
        currentQuestionIdx: prev.currentQuestionIdx - 1,
      }));
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleRetake = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setError("");
    setUnvisitedWarning(null);
    setState({
      currentQuestionIdx: 0,
      freeTextAnswers: {},
      q3Marks: [],
      nextExhibitSeq: 1,
      visitedAreas: ["bedroom"],
      q5Sketch: null,
      q6Rows: null,
      q6Checklist: {
        photoBefore: false,
        printsFirst: false,
        freshGloves: false,
      },
      q7Answers: {},
      q8Memo: null,
      q10WarningAccepted: false,
      q10BodyMarks: [],
      q11Form: null,
      q14Dialogue: null,
      q16Letter: null,
      checkedQuestions: {},
      evaluations: {},
      submittedAll: false,
      elapsedSeconds: 0,
    });
  };

  return (
    <div className="quiz-page">
      <div className="quiz-watermark" aria-hidden="true">
        SVPNPA
      </div>

      <header className="quiz-header">
        <button type="button" className="quiz-back" onClick={onBack}>
          <ArrowLeft size={18} />
          Back to Case Study
        </button>

        <div className="quiz-header-title">
          <ClipboardList size={21} />
          <span>{assessmentTitle}</span>
        </div>

        <span className="quiz-header-label">SVPNPA</span>
      </header>

      <main className="quiz-container quiz-container-wide">
        {!state.submittedAll ? (
          <>
            <div className="quiz-intro">
              <span className="quiz-eyebrow">
                SCENE OF CRIME (SOC) MODULE · CASE 1 · ROLE: IO
              </span>

              <h1>Investigation Assessment (Q1–Q{totalQuestions})</h1>

              <p>
                Act as the Investigating Officer. Complete each stage in
                sequence; your answers, marks, and exhibits carry forward
                automatically to later stages.
              </p>

              <div className="quiz-toolbar-pills">
                <div className="exam-security-note">
                  <ShieldCheck size={17} />
                  <span>Autosave enabled · Answers carry forward</span>
                </div>

                <button
                  type="button"
                  className="case-docs-trigger"
                  onClick={() => {
                    setDocsTab("fir");
                    setDocsOpen(true);
                  }}
                >
                  <FileText size={16} />
                  Case Documents (FIR)
                </button>

                <button
                  type="button"
                  className="case-docs-trigger secondary-trigger"
                  onClick={() => {
                    setDocsTab("carried");
                    setDocsOpen(true);
                  }}
                >
                  <Layers size={16} />
                  Data Carried Forward
                </button>

                {onWatchTrainingVideo && (
                  <button
                    type="button"
                    className="case-docs-trigger secondary-trigger"
                    onClick={onWatchTrainingVideo}
                  >
                    <Eye size={16} />
                    SOC Training Video
                  </button>
                )}
              </div>
            </div>

            {/* 9-Stage Stepper & Overall Progress */}
            <div className="quiz-progress-card">
              <div className="quiz-progress-info">
                <span>
                  Stage {question.stageId} of {activeStages.length}:{" "}
                  <strong>{question.stageTitle}</strong> · Question{" "}
                  {question.number} of {totalQuestions}
                </span>

                <strong>
                  {Math.round(((currentIdx + 1) / totalQuestions) * 100)}%
                </strong>
              </div>

              <div className="quiz-progress-track">
                <div
                  style={{
                    width: `${((currentIdx + 1) / totalQuestions) * 100}%`,
                  }}
                />
              </div>

              <div className="stage-pills-strip">
                {activeStages.map((st) => {
                  const isActive = st.id === question.stageId;
                  const stEval = stageResults.find((r) => r.id === st.id);
                  const allChecked = st.questions.every(
                    (qId) => state.checkedQuestions[qId]
                  );
                  return (
                    <span
                      key={st.id}
                      className={`stage-chip ${isActive ? "active-stage" : ""} ${allChecked
                        ? stEval?.passed
                          ? "stage-passed"
                          : "stage-failed"
                        : ""
                        }`}
                    >
                      {st.id}. {st.title}
                    </span>
                  );
                })}
              </div>
            </div>

            <section className="question-card">
              <div className="question-top">
                <div className="question-badge-group">
                  <span className="question-number">
                    STAGE {question.stageId} · {question.id}:{" "}
                    {question.title.toUpperCase()}
                  </span>
                </div>

                <div className="question-timer">
                  <Clock size={17} />
                  <strong>{formatElapsed(state.elapsedSeconds)}</strong>
                </div>
              </div>

              {question.probationerSees && (
                <div className="probationer-sees-bar">
                  <FolderOpen size={15} />
                  <span>
                    <strong>Probationer sees:</strong> {question.probationerSees}
                  </span>
                </div>
              )}

              <h2>{question.questionText}</h2>

              {/* Question-Specific Interactive Workspaces */}
              {question.id === "Q2" && question.answerType === "free_text" && (
                <Q2FrontHousePreview />
              )}

              {question.answerType === "scene_marking" && (
                <Q3SceneWorkspace
                  marks={state.q3Marks}
                  onChangeMarks={(nextMarks) =>
                    setState((prev) => ({ ...prev, q3Marks: nextMarks }))
                  }
                  nextExhibitSeq={state.nextExhibitSeq}
                  onBumpExhibitSeq={(delta) =>
                    setState((prev) => ({
                      ...prev,
                      nextExhibitSeq: prev.nextExhibitSeq + delta,
                    }))
                  }
                  visitedAreas={state.visitedAreas}
                  onVisitArea={(areaId) =>
                    setState((prev) => {
                      const existing = prev.visitedAreas || [];
                      if (existing.includes(areaId)) return prev;
                      return { ...prev, visitedAreas: [...existing, areaId] };
                    })
                  }
                  isSubmitted={state.submittedAll}
                  evaluation={null}
                />
              )}

              {question.id === "Q4" && question.answerType === "free_text" && (
                <div className="q4-scene-ref-wrap">
                  <button
                    type="button"
                    className="btn-secondary-sm"
                    onClick={() => setShowQ4SceneRef((v) => !v)}
                  >
                    <Eye size={15} />{" "}
                    {showQ4SceneRef
                      ? "Hide Scene & Q3 Marks"
                      : "View Scene & Submitted Q3 Marks"}
                  </button>
                  {showQ4SceneRef && (
                    <div className="q4-scene-collapse">
                      <Q3SceneWorkspace
                        marks={state.q3Marks}
                        onChangeMarks={() => { }}
                        nextExhibitSeq={state.nextExhibitSeq}
                        onBumpExhibitSeq={() => { }}
                        visitedAreas={state.visitedAreas}
                        onVisitArea={() => { }}
                        isSubmitted={true}
                        evaluation={state.evaluations.Q3}
                        readOnly={true}
                      />
                    </div>
                  )}
                </div>
              )}

              {question.answerType === "rough_sketch" && (
                <Q5RoughSketch
                  sketchState={state.q5Sketch}
                  onChangeSketch={(nextSketch) =>
                    setState((prev) => ({ ...prev, q5Sketch: nextSketch }))
                  }
                  q3Marks={state.q3Marks}
                  isSubmitted={state.submittedAll}
                />
              )}

              {question.answerType === "collection_table" && (
                <Q6CollectionRecord
                  rows={activeQ6Rows}
                  onChangeRows={(nextRows) =>
                    setState((prev) => ({ ...prev, q6Rows: nextRows }))
                  }
                  checklist={state.q6Checklist}
                  onChangeChecklist={(nextChecklist) =>
                    setState((prev) => ({
                      ...prev,
                      q6Checklist: nextChecklist,
                    }))
                  }
                  isSubmitted={state.submittedAll}
                />
              )}

              {question.answerType === "sub_questions" && (
                <Q7SeizureProcedure
                  question={question}
                  subAnswers={state.q7Answers}
                  onChangeSubAnswers={(nextAns) =>
                    setState((prev) => ({ ...prev, q7Answers: nextAns }))
                  }
                  isSubmitted={state.submittedAll}
                />
              )}

              {question.answerType === "seizure_memo_review" && (
                <Q8SeizureMemoReview
                  memo={activeQ8Memo}
                  onChangeMemo={(nextMemo) =>
                    setState((prev) => ({ ...prev, q8Memo: nextMemo }))
                  }
                  isSubmitted={state.submittedAll}
                />
              )}

              {question.answerType === "body_marking" && (
                <Q10BodyMarking
                  warningAccepted={state.q10WarningAccepted}
                  onAcceptWarning={() =>
                    setState((prev) => ({
                      ...prev,
                      q10WarningAccepted: true,
                    }))
                  }
                  bodyMarks={state.q10BodyMarks}
                  onChangeBodyMarks={(nextMarks) =>
                    setState((prev) => ({ ...prev, q10BodyMarks: nextMarks }))
                  }
                  isSubmitted={state.submittedAll}
                />
              )}

              {question.answerType === "inquest_form" && (
                <Q11InquestReportForm
                  form={activeQ11Form}
                  onChangeForm={(nextForm) =>
                    setState((prev) => ({ ...prev, q11Form: nextForm }))
                  }
                  isSubmitted={state.submittedAll}
                />
              )}

              {question.answerType === "dialogue" && (
                <Q14ConclusionsDialogue
                  dialogueState={state.q14Dialogue}
                  onChangeDialogue={(nextD) =>
                    setState((prev) => ({ ...prev, q14Dialogue: nextD }))
                  }
                  isSubmitted={state.submittedAll}
                />
              )}

              {question.answerType === "letter_of_advice" && (
                <Q16LetterOfAdvice
                  letter={state.q16Letter}
                  onChangeLetter={(nextL) =>
                    setState((prev) => ({ ...prev, q16Letter: nextL }))
                  }
                  isSubmitted={state.submittedAll}
                />
              )}

              {/* Short Input Answer Box (Admin-configured) */}
              {question.answerType === "bns-input" && (
                <div className="fir-quiz-bns-wrap">
                  <label
                    className="answer-label"
                    htmlFor={`soc-quiz-input-${question.id}`}
                  >
                    Your Answer <span>* Required</span>
                  </label>
                  <input
                    key={question.id}
                    id={`soc-quiz-input-${question.id}`}
                    type="text"
                    className="fir-quiz-text-input"
                    disabled={state.submittedAll}
                    value={state.freeTextAnswers[question.id] || ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setState((prev) => ({
                        ...prev,
                        freeTextAnswers: {
                          ...prev.freeTextAnswers,
                          [question.id]: val,
                        },
                      }));
                      setError("");
                    }}
                    placeholder={question.placeholder || "Type your answer..."}
                    maxLength={240}
                  />
                </div>
              )}

              {/* Multiple Choice Radio Cards (Admin-configured) */}
              {(question.answerType === "choice" ||
                question.answerType === "mcq") && (
                <div
                  className="fir-quiz-options"
                  role="radiogroup"
                  aria-label={question.questionText}
                >
                  {(question.options || []).map((opt) => {
                    const selected =
                      state.freeTextAnswers[question.id] === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        disabled={state.submittedAll}
                        aria-checked={selected}
                        className={`fir-quiz-option-card ${selected ? "selected" : ""}`}
                        onClick={() => {
                          setState((prev) => ({
                            ...prev,
                            freeTextAnswers: {
                              ...prev.freeTextAnswers,
                              [question.id]: opt.value,
                            },
                          }));
                          setError("");
                        }}
                      >
                        <span className="fir-quiz-option-radio" aria-hidden="true">
                          {selected && <span className="fir-quiz-option-dot" />}
                        </span>
                        <div className="fir-quiz-option-text">
                          <strong>{opt.label}</strong>
                          {opt.hint && <span>{opt.hint}</span>}
                        </div>
                        {selected && (
                          <CheckCircle
                            size={19}
                            className="fir-quiz-option-check"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Free Text / Panchanama Answer Box */}
              {(question.answerType === "free_text" ||
                question.answerType === "panchanama" ||
                question.answerType === "descriptive") && (
                  <>
                    <label className="answer-label">
                      {question.answerType === "panchanama"
                        ? 'Write in Panchas\' Voice ("We, the above-named panchas...")'
                        : "Your Answer"}{" "}
                      <span>* Required</span>
                    </label>

                    <textarea
                      className="written-answer"
                      value={state.freeTextAnswers[question.id] || ""}
                      disabled={state.submittedAll}
                      onChange={(e) => {
                        const val = e.target.value;
                        setState((prev) => ({
                          ...prev,
                          freeTextAnswers: {
                            ...prev.freeTextAnswers,
                            [question.id]: val,
                          },
                        }));
                        setError("");
                      }}
                      placeholder={
                        question.answerType === "panchanama"
                          ? 'We, the above-named panchas, summoned on written notice by the IO at H.No. 4-12/3...'
                          : "Type your detailed IO response here..."
                      }
                      rows={question.answerType === "panchanama" ? 11 : 7}
                      maxLength={8000}
                    />

                    <div className="answer-helper">
                      <span>
                        {question.dataCarriedForward}
                      </span>
                      <span>
                        {(state.freeTextAnswers[question.id] || "").length}/8000
                      </span>
                    </div>
                  </>
                )}

              {/* Q3 Unvisited Areas Reminder */}
              {unvisitedWarning && unvisitedWarning.length > 0 && (
                <div className="unvisited-warning-box">
                  <AlertTriangle size={18} />
                  <div>
                    <strong>Areas not yet visited:</strong>{" "}
                    {unvisitedWarning.join(", ")}. You can explore those rooms
                    before submitting, or submit as is.
                    <div className="unvisited-actions">
                      <button
                        type="button"
                        className="btn-secondary-sm"
                        onClick={() => handleNextQuestion(true)}
                      >
                        Continue Anyway
                      </button>
                      <button
                        type="button"
                        className="btn-secondary-sm"
                        onClick={() => setUnvisitedWarning(null)}
                      >
                        Continue Inspecting
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {error && <p className="quiz-error">{error}</p>}

              <div className="question-navigation">
                <button
                  type="button"
                  className="previous-question"
                  disabled={currentIdx === 0}
                  onClick={goPrevious}
                >
                  <ArrowLeft size={17} />
                  Previous
                </button>

                <div className="nav-right-group">
                  <button
                    type="button"
                    className="next-question"
                    onClick={() => handleNextQuestion(false)}
                  >
                    {currentIdx === totalQuestions - 1
                      ? "Finish & Submit Assessment"
                      : question.id === "Q8"
                        ? "Confirm & Next Question"
                        : "Next Question"}
                    <ArrowRight size={17} />
                  </button>
                </div>
              </div>
            </section>

            <p className="quiz-note">
              SOC Module Case 1 (Stages 1–{activeStages.length}, Q1–Q{totalQuestions}) · Critical point failures
              prevent stage pass · Unmatched observations flagged to faculty
            </p>
          </>
        ) : (
          <section className="result-card">
            <div
              className={`result-icon ${overallPassed ? "passed" : "failed"}`}
            >
              {overallPassed ? (
                <Trophy size={38} />
              ) : (
                <ClipboardList size={38} />
              )}
            </div>

            <span className="quiz-eyebrow">
              SOC MODULE · CASE 1 COMPLETED
            </span>

            <h1>
              {overallPassed
                ? "Assessment Passed!"
                : "Critical Points / Stages Need Review"}
            </h1>

            <p className="result-subtitle">
              {overallPassed
                ? "You satisfied all critical checks and passed every investigation stage."
                : "Missing any [Critical] point means that stage is not passed, whatever else is right. Review stage-by-stage feedback below."}
            </p>

            <div className="result-percentage">
              <strong>{overallPercentage}%</strong>
              <span>
                {passedStagesCount}/{activeStages.length} Stages Passed
              </span>
            </div>

            <div className="result-stats">
              <div className="result-stat correct-stat">
                <CheckCircle size={23} />
                <strong>{passedStagesCount}</strong>
                <span>Stages Passed</span>
              </div>

              <div className="result-stat wrong-stat">
                <XCircle size={23} />
                <strong>{activeStages.length - passedStagesCount}</strong>
                <span>Stages Not Passed</span>
              </div>

              <div className="result-stat total-stat">
                <Clock size={23} />
                <strong>{formatElapsed(state.elapsedSeconds)}</strong>
                <span>Total Time</span>
              </div>
            </div>

            <div
              className={`result-status ${overallPassed ? "pass" : "fail"}`}
            >
              {overallPassed ? "ALL STAGES PASSED" : "STAGE REVIEW REQUIRED"}
              <span>All {activeStages.length} stages &amp; critical checks required</span>
            </div>

            <div className="review-heading">
              <h2>Stage-by-Stage Performance &amp; Answer Review</h2>
              <p>
                Review stage outcomes and extra responses flagged for faculty
                review.
              </p>
            </div>

            <div className="answer-review-list">
              {stageResults.map((st) => (
                <div key={st.id} className="review-item">
                  <div className="review-item-heading">
                    <strong>
                      Stage {st.id}: {st.title} ({st.questions.join(", ")})
                    </strong>
                    <span
                      className={st.passed ? "review-correct" : "review-wrong"}
                    >
                      {st.passed ? "Stage Passed" : "Stage Not Passed"}
                    </span>
                  </div>

                  {st.qResults.map((qr) => (
                    <div key={qr.questionId} className="review-q-subblock">
                      <strong>
                        {qr.questionId} ({qr.scorePercent}%)
                      </strong>
                      {qr.extraFlaggedToFaculty?.length > 0 && (
                        <p className="review-faculty-line">
                          Flagged to faculty:{" "}
                          {qr.extraFlaggedToFaculty.join(" | ")}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>

            <div className="result-actions">
              <button
                type="button"
                className="retake-button"
                onClick={handleRetake}
              >
                <RotateCcw size={17} />
                Retake Quiz
              </button>

              <button
                type="button"
                className="back-training-button"
                onClick={onBack}
              >
                Back to Case Study
              </button>
            </div>
          </section>
        )}
      </main>

      <CaseDocumentsDrawer
        isOpen={docsOpen}
        onClose={() => setDocsOpen(false)}
        activeTab={docsTab}
        onTabChange={setDocsTab}
        q3Marks={state.q3Marks}
        sketchState={state.q5Sketch}
        seizureMemo={activeQ8Memo}
        bodyMarks={state.q10BodyMarks}
        panchanamaText={state.freeTextAnswers.Q13 || ""}
        currentQuestionNumber={question.number}
      />
    </div>
  );
}

export default Quiz;

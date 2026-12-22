import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  ClipboardList,
  Clock,
  FilePlus,
  FileText,
  RotateCcw,
  ShieldCheck,
  Trophy,
} from "lucide-react";
import "./Quiz.css";

const FIR_QUIZ_QUESTIONS = [
  {
    id: "q1WitnessAnotherStation",
    number: 1,
    label: "Q1",
    type: "bns-input",
    question: "What Would you do after having complint ? write your answer in box.",
    placeholder: "Type your answer...",
  },
  {
    id: "q2BnsSection",
    number: 2,
    label: "Q2",
    type: "bns-input",
    question:
      "Whether you like to conduct enquiry Justify",
    placeholder: "Type your answer...",
  },
  {
    id: "q3OffenceCategory",
    number: 3,
    label: "Q3",
    type: "choice",
    question: "Whether it's cognizable offence or non-cognizable offence ",
    options: [
      {
        value: "Yes",
        label: "Yes",
        hint: "Enable guided assistance during FIR form registration.",
      },
      {
        value: "No",
        label: "No",
        hint: "Proceed independently to the FIR registration form.",

      },
    ],
  },
  {
    id: "q4RequireAssistance",
    number: 4,
    label: "Q4",
    type: "bns-input",
    question: "Under what section BNSS you like to resistered?",
    placeholder: "Type your answer...",

  },

];

function formatElapsed(seconds = 0) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function normalizeChoiceOptions(options) {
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

function buildActiveFirQuestions(assessmentData) {
  const dbQuestions = assessmentData?.questions;
  if (!Array.isArray(dbQuestions) || dbQuestions.length === 0) {
    return FIR_QUIZ_QUESTIONS;
  }

  return dbQuestions.map((q, idx) => {
    const isChoice = q.questionType === "choice" || q.questionType === "mcq";
    return {
      id: String(q.questionId || `q${idx + 1}`),
      number: idx + 1,
      label: String(q.label || `Q${idx + 1}`),
      type: isChoice ? "choice" : "bns-input",
      question: String(q.prompt || ""),
      placeholder: String(q.placeholder || "Type your answer..."),
      options: isChoice ? normalizeChoiceOptions(q.options) : [],
    };
  });
}

/**
 * Dynamic pre-registration quiz shown after the FIR training video
 * and immediately followed by Register FIR upon completion.
 */
function FIRQuiz({
  onBack,
  onComplete,
  onProceedToFIR,
  onRetake,
  assessmentData,
}) {
  const activeQuestions = useMemo(
    () => buildActiveFirQuestions(assessmentData),
    [assessmentData]
  );
  const quizTitle =
    assessmentData?.assessmentName || "FIR Pre-Registration Quiz";

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState("");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [submittedResult, setSubmittedResult] = useState(null);

  useEffect(() => {
    if (submittedResult) return undefined;
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [submittedResult]);

  const totalQuestions = activeQuestions.length;
  const safeIdx = Math.min(currentIdx, Math.max(0, totalQuestions - 1));
  const question = activeQuestions[safeIdx];
  const currentValue = String(answers[question.id] || "").trim();
  const answeredCount = activeQuestions.filter(
    (q) => String(answers[q.id] || "").trim().length > 0
  ).length;
  const progressPercent = Math.round(((safeIdx + 1) / totalQuestions) * 100);

  const setAnswer = (questionId, value) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    setError("");
  };

  const handleNextOrSubmit = () => {
    if (!currentValue) {
      setError(
        question.type === "bns-input"
          ? "Please enter your answer before continuing."
          : "Please select an option before continuing."
      );
      return;
    }

    if (safeIdx < totalQuestions - 1) {
      setCurrentIdx((prev) => Math.min(totalQuestions - 1, prev + 1));
      setError("");
      return;
    }

    const firstUnansweredIdx = activeQuestions.findIndex(
      (q) => !String(answers[q.id] || "").trim()
    );
    if (firstUnansweredIdx !== -1) {
      setCurrentIdx(firstUnansweredIdx);
      setError(
        `Please complete all ${totalQuestions} questions before proceeding to Register FIR.`
      );
      return;
    }

    const cleanedAnswers = {};
    const answerSummaries = activeQuestions.map((q) => {
      const val = String(answers[q.id] || "").trim();
      cleanedAnswers[q.id] = val;
      return {
        id: q.id,
        label: q.label,
        question: q.question,
        answer: val,
      };
    });

    const resultPayload = {
      assessmentType: "fir-pre-quiz",
      moduleSlug: "murder-fir",
      assessmentName: quizTitle,
      correct: totalQuestions,
      total: totalQuestions,
      percentage: 100,
      passed: true,
      stagesPassed: 1,
      totalStages: 1,
      timeTakenSeconds: elapsedSeconds,
      answers: cleanedAnswers,
      answerSummaries,
    };

    setSubmittedResult(resultPayload);
    setError("");
    window.scrollTo(0, 0);
    onComplete?.(resultPayload);
  };

  const handleRetake = () => {
    setCurrentIdx(0);
    setAnswers({});
    setError("");
    setElapsedSeconds(0);
    setSubmittedResult(null);
    onRetake?.();
  };

  return (
    <div className="quiz-page">
      <div className="quiz-watermark" aria-hidden="true">
        SVPNPA FIR
      </div>

      <header className="quiz-header">
        <button type="button" className="quiz-back" onClick={onBack}>
          <ArrowLeft size={17} />
          Back to FIR Video
        </button>

        <div className="quiz-header-title">
          <ShieldCheck size={19} color="#dfc37a" />
          <span>{quizTitle}</span>
        </div>

        <span className="quiz-header-label">SEC 173 BNSS</span>
      </header>

      <main className="quiz-container">
        {!submittedResult ? (
          <>
            <section className="quiz-intro">
              <span className="quiz-eyebrow">
                FIR MODULE · PRE-REGISTRATION ASSESSMENT
              </span>
              <h1>{quizTitle}</h1>
              <p>
                Answer these {totalQuestions} questions from the FIR training
                module and click Submit to unlock Register FIR.
              </p>
            </section>

            <div className="quiz-progress-card">
              <div className="quiz-progress-info">
                <span>
                  Question <strong>{question.number}</strong> of {totalQuestions}
                </span>
                <span className="fir-quiz-progress-meta">
                  <Clock size={14} /> {formatElapsed(elapsedSeconds)} ·{" "}
                  {answeredCount}/{totalQuestions} Answered
                </span>
              </div>

              <div className="quiz-progress-track">
                <div style={{ width: `${progressPercent}%` }} />
              </div>

              <div className="fir-quiz-step-pills" role="tablist" aria-label="Quiz questions">
                {activeQuestions.map((q, idx) => {
                  const isAnswered = String(answers[q.id] || "").trim().length > 0;
                  const isCurrent = idx === safeIdx;
                  const canJump = isAnswered || idx <= safeIdx;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      disabled={!canJump}
                      className={`fir-quiz-step-pill ${isCurrent ? "current" : ""} ${isAnswered ? "answered" : ""
                        }`}
                      onClick={() => {
                        if (canJump) {
                          setCurrentIdx(idx);
                          setError("");
                        }
                      }}
                    >
                      {isAnswered && !isCurrent && <CheckCircle size={13} />}
                      {q.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <section className="question-card">
              <div className="question-top">
                <span className="question-number">
                  QUESTION {question.number} OF {totalQuestions}
                </span>
                <span className="question-timer">
                  <FileText size={14} />
                  Required for FIR
                </span>
              </div>

              <h2>{question.question}</h2>

              {question.type === "bns-input" ? (
                <div className="fir-quiz-bns-wrap">
                  <label className="answer-label" htmlFor={`fir-quiz-input-${question.id}`}>
                    Your Answer <span>* Required</span>
                  </label>
                  <input
                    key={question.id}
                    id={`fir-quiz-input-${question.id}`}
                    type="text"
                    className="fir-quiz-text-input"
                    value={answers[question.id] || ""}
                    onChange={(e) => setAnswer(question.id, e.target.value)}
                    placeholder={question.placeholder || question.options?.[0]?.placeholder || "Type your answer..."}
                    maxLength={120}
                  />
                </div>
              ) : (
                <div
                  className="fir-quiz-options"
                  role="radiogroup"
                  aria-label={question.question}
                >
                  {question.options.map((opt) => {
                    const selected = answers[question.id] === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        className={`fir-quiz-option-card ${selected ? "selected" : ""}`}
                        onClick={() => setAnswer(question.id, opt.value)}
                      >
                        <span className="fir-quiz-option-radio" aria-hidden="true">
                          {selected && <span className="fir-quiz-option-dot" />}
                        </span>
                        <div className="fir-quiz-option-text">
                          <strong>{opt.label}</strong>
                          <span>{opt.hint}</span>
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

              {error && <p className="quiz-error">{error}</p>}

              <div className="question-navigation">
                <button
                  type="button"
                  className="previous-question"
                  disabled={safeIdx === 0}
                  onClick={() => {
                    setCurrentIdx((prev) => Math.max(0, prev - 1));
                    setError("");
                  }}
                >
                  <ArrowLeft size={17} />
                  Previous
                </button>

                <button
                  type="button"
                  className="next-question"
                  onClick={handleNextOrSubmit}
                >
                  {safeIdx === totalQuestions - 1 ? (
                    <>
                      Submit
                      <CheckCircle size={17} />
                    </>
                  ) : (
                    <>
                      Next Question
                      <ArrowRight size={17} />
                    </>
                  )}
                </button>
              </div>
            </section>

            <p className="quiz-note">
              {quizTitle} (Q1–Q{totalQuestions}) · Click Submit to unlock Register FIR
            </p>
          </>
        ) : (
          <section className="result-card">
            <div className="result-icon passed">
              <Trophy size={38} />
            </div>

            <span className="quiz-eyebrow">
              FIR MODULE · QUIZ SUBMITTED
            </span>

            <h1>Quiz Completed! Ready to Register FIR</h1>

            <p className="result-subtitle">
              All {totalQuestions} pre-registration questions have been submitted. Click{" "}
              <strong>Register FIR</strong> below to fill out and submit the
              official FIR form.
            </p>

            <div className="result-percentage">
              <strong>{submittedResult.percentage}%</strong>
              <span>
                {submittedResult.correct}/{submittedResult.total} Questions
                Answered
              </span>
            </div>

            <div className="result-stats">
              <div className="result-stat correct-stat">
                <CheckCircle size={23} />
                <strong>{submittedResult.correct}</strong>
                <span>Answered</span>
              </div>

              <div className="result-stat">
                <ClipboardList size={23} color="#1d4ed8" />
                <strong>{submittedResult.total}</strong>
                <span>Total Questions</span>
              </div>

              <div className="result-stat total-stat">
                <Clock size={23} />
                <strong>
                  {formatElapsed(submittedResult.timeTakenSeconds)}
                </strong>
                <span>Total Time</span>
              </div>
            </div>

            <div className="result-status pass">
              QUIZ PASSED · READY FOR FIR
              <span>Register FIR Unlocked</span>
            </div>

            <div className="result-actions fir-quiz-result-actions">
              <button
                type="button"
                className="submit-fir-button"
                onClick={() => onProceedToFIR?.(submittedResult)}
              >
                <FilePlus size={18} />
                Register FIR
                <ArrowRight size={17} />
              </button>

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
                <ArrowLeft size={17} />
                Back to FIR Video
              </button>
            </div>

            <div className="review-heading">
              <h2>Submitted Answers Summary</h2>
              <p>
                Time taken: {formatElapsed(submittedResult.timeTakenSeconds)} ·
                These responses carry forward to Register FIR.
              </p>
            </div>

            <div className="answer-review-list">
              {activeQuestions.map((q) => (
                <div key={q.id} className="review-item">
                  <div className="review-item-heading">
                    <strong>{q.label}</strong>
                    <span className="review-correct">
                      <CheckCircle size={13} /> Answered
                    </span>
                  </div>
                  <p>{q.question}</p>
                  <div className="review-answer">
                    <strong>Your Response</strong>
                    <p>{submittedResult.answers[q.id]}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default FIRQuiz;

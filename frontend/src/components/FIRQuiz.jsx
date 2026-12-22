import { useEffect, useState } from "react";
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

const BNS_QUICK_SECTIONS = [
  { value: "101", label: "BNS 101 (Murder)" },
  { value: "103(1)", label: "BNS 103(1) (Punishment for Murder)" },
  { value: "303(2)", label: "BNS 303(2) (Theft)" },
  { value: "123", label: "BNS 123 (Causing Hurt by Poison)" },
  { value: "332(a)", label: "BNS 332(a) (House-Trespass)" },
  { value: "Not Required", label: "Not Required" },
];

const FIR_QUIZ_QUESTIONS = [
  {
    id: "q1WitnessAnotherStation",
    number: 1,
    label: "Q1",
    type: "choice",
    question: "Would you like to witness the complaint at another police station?",
    options: [
      {
        value: "Yes",
        label: "Yes",
        hint: "Record and forward under Zero FIR / inter-station jurisdiction.",
      },
      {
        value: "No",
        label: "No",
        hint: "Proceed within the current police station jurisdiction.",
      },
    ],
  },
  {
    id: "q2BnsSection",
    number: 2,
    label: "Q2",
    type: "bns-input",
    question:
      "Under which section of the BNS would you like to proceed with registering the FIR, if required?",
    placeholder: "e.g., 103(1), 101, 303(2) or Not Required",
  },
  {
    id: "q3OffenceCategory",
    number: 3,
    label: "Q3",
    type: "choice",
    question: "Whether it's cognizable offence or non-cognizable offence?",
    options: [
      {
        value: "Cognizable Offence",
        label: "Cognizable Offence",
        hint: "Mandatory FIR registration under Section 173 BNSS.",
      },
      {
        value: "Non-Cognizable Offence",
        label: "Non-Cognizable Offence",
        hint: "Non-Cognizable Report / Magistrate order under Section 174 BNSS.",
      },
    ],
  },
  {
    id: "q4RequireAssistance",
    number: 4,
    label: "Q4",
    type: "choice",
    question: "Do you require assistance regarding FIR registration?",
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
    id: "q5ComplaintInquiry",
    number: 5,
    label: "Q5",
    type: "choice",
    question: "Writing like to complaint the inquiry – Yes/No",
    options: [
      {
        value: "Yes",
        label: "Yes",
        hint: "Proceed with written complaint inquiry documentation.",
      },
      {
        value: "No",
        label: "No",
        hint: "Do not initiate a written complaint inquiry.",
      },
    ],
  },
];

function formatElapsed(seconds = 0) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function toggleSectionValue(currentRaw, chipValue) {
  const trimmed = String(currentRaw || "").trim();
  if (chipValue === "Not Required") {
    return trimmed === "Not Required" ? "" : "Not Required";
  }

  const existing = trimmed && trimmed !== "Not Required"
    ? trimmed.split(",").map((s) => s.trim()).filter(Boolean)
    : [];

  const next = existing.includes(chipValue)
    ? existing.filter((s) => s !== chipValue)
    : [...existing, chipValue];

  return next.join(", ");
}

/**
 * 5-question pre-registration quiz shown after the FIR training video
 * and immediately followed by Register FIR upon completion.
 */
function FIRQuiz({ onBack, onComplete, onProceedToFIR, onRetake }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({
    q1WitnessAnotherStation: "",
    q2BnsSection: "",
    q3OffenceCategory: "",
    q4RequireAssistance: "",
    q5ComplaintInquiry: "",
  });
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

  const totalQuestions = FIR_QUIZ_QUESTIONS.length;
  const question = FIR_QUIZ_QUESTIONS[currentIdx];
  const currentValue = String(answers[question.id] || "").trim();
  const answeredCount = FIR_QUIZ_QUESTIONS.filter(
    (q) => String(answers[q.id] || "").trim().length > 0
  ).length;
  const progressPercent = Math.round(((currentIdx + 1) / totalQuestions) * 100);

  const setAnswer = (questionId, value) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    setError("");
  };

  const handleNextOrSubmit = () => {
    if (!currentValue) {
      setError(
        question.type === "bns-input"
          ? "Please enter a BNS section (or select Not Required) before continuing."
          : "Please select an option before continuing."
      );
      return;
    }

    if (currentIdx < totalQuestions - 1) {
      setCurrentIdx((prev) => prev + 1);
      setError("");
      return;
    }

    const firstUnansweredIdx = FIR_QUIZ_QUESTIONS.findIndex(
      (q) => !String(answers[q.id] || "").trim()
    );
    if (firstUnansweredIdx !== -1) {
      setCurrentIdx(firstUnansweredIdx);
      setError("Please complete all 5 questions before proceeding to Register FIR.");
      return;
    }

    const cleanedAnswers = {
      q1WitnessAnotherStation: answers.q1WitnessAnotherStation.trim(),
      q2BnsSection: answers.q2BnsSection.trim(),
      q3OffenceCategory: answers.q3OffenceCategory.trim(),
      q4RequireAssistance: answers.q4RequireAssistance.trim(),
      q5ComplaintInquiry: answers.q5ComplaintInquiry.trim(),
    };

    const resultPayload = {
      assessmentType: "fir-pre-quiz",
      moduleSlug: "murder-fir",
      assessmentName: "FIR Pre-Registration Quiz",
      correct: totalQuestions,
      total: totalQuestions,
      percentage: 100,
      passed: true,
      stagesPassed: 1,
      totalStages: 1,
      timeTakenSeconds: elapsedSeconds,
      answers: cleanedAnswers,
    };

    setSubmittedResult(resultPayload);
    setError("");
    window.scrollTo(0, 0);
    onComplete?.(resultPayload);
  };

  const handleRetake = () => {
    setCurrentIdx(0);
    setAnswers({
      q1WitnessAnotherStation: "",
      q2BnsSection: "",
      q3OffenceCategory: "",
      q4RequireAssistance: "",
      q5ComplaintInquiry: "",
    });
    setError("");
    setElapsedSeconds(0);
    setSubmittedResult(null);
    onRetake?.();
  };

  const selectedChips = String(answers.q2BnsSection || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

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
          <span>FIR Pre-Registration Quiz</span>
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
              <h1>FIR Pre-Registration Quiz</h1>
              <p>
                Answer these 5 questions from the FIR training module and click
                Submit to unlock Register FIR.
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
                {FIR_QUIZ_QUESTIONS.map((q, idx) => {
                  const isAnswered = String(answers[q.id] || "").trim().length > 0;
                  const isCurrent = idx === currentIdx;
                  const canJump = isAnswered || idx <= currentIdx;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      disabled={!canJump}
                      className={`fir-quiz-step-pill ${isCurrent ? "current" : ""} ${
                        isAnswered ? "answered" : ""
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
                  <label className="answer-label" htmlFor="fir-quiz-bns-input">
                    BNS Section(s) <span>* Required</span>
                  </label>
                  <input
                    id="fir-quiz-bns-input"
                    type="text"
                    className="fir-quiz-text-input"
                    value={answers.q2BnsSection}
                    onChange={(e) => setAnswer("q2BnsSection", e.target.value)}
                    placeholder={question.placeholder}
                    maxLength={120}
                  />

                  <div className="fir-quiz-chips-wrap">
                    <span className="fir-quiz-chips-label">
                      Quick-select common BNS sections:
                    </span>
                    <div className="fir-quiz-chips">
                      {BNS_QUICK_SECTIONS.map((chip) => {
                        const active = selectedChips.includes(chip.value);
                        return (
                          <button
                            key={chip.value}
                            type="button"
                            className={`fir-quiz-chip ${active ? "selected" : ""}`}
                            onClick={() =>
                              setAnswer(
                                "q2BnsSection",
                                toggleSectionValue(answers.q2BnsSection, chip.value)
                              )
                            }
                          >
                            {chip.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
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
                  disabled={currentIdx === 0}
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
                  {currentIdx === totalQuestions - 1 ? (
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
              FIR Pre-Registration Quiz (Q1–Q5) · Click Submit to unlock Register FIR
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
              All 5 pre-registration questions have been submitted. Click{" "}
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
              {FIR_QUIZ_QUESTIONS.map((q) => (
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

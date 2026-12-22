import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import {
  INTERACTIVE_QUESTION_TYPES,
  QUESTION_TYPE_LABELS,
  buildNewQuestionRow,
} from "./quizEditorUtils";

const SOC_STAGE_PRESETS = [
  { id: 1, title: "Leaving the police station" },
  { id: 2, title: "Before entering the scene" },
  { id: 3, title: "Observe, mark and sketch" },
  { id: 4, title: "Collection and seizure" },
  { id: 5, title: "Inquest" },
  { id: 6, title: "SoC panchanama" },
  { id: 7, title: "Conclusions" },
  { id: 8, title: "Plan of action" },
  { id: 9, title: "Letter of advice" },
];

function AdminQuizEditorModal({
  isOpen,
  editingQuizId,
  quizForm,
  setQuizForm,
  expandedMap,
  setExpandedMap,
  saving,
  onClose,
  onSave,
  onResetDefaults,
}) {
  if (!isOpen) return null;

  const isFirMode = Boolean(
    quizForm.isBuiltInFirQuiz ||
      quizForm.quizKind === "fir-pre-quiz" ||
      quizForm.slug === "fir-pre-quiz"
  );
  const isSocMode = Boolean(
    quizForm.isBuiltInCase1 ||
      quizForm.quizKind === "soc-case1" ||
      quizForm.slug === "murder-soc-case-1"
  );
  const isBuiltIn = isFirMode || isSocMode;

  const toggleExpanded = (idx) => {
    setExpandedMap((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const expandAll = () => {
    const next = {};
    quizForm.questions.forEach((_, idx) => {
      next[idx] = true;
    });
    setExpandedMap(next);
  };

  const collapseAll = () => {
    setExpandedMap({});
  };

  const updateQuestion = (idx, updater) => {
    setQuizForm((prev) => ({
      ...prev,
      questions: prev.questions.map((q, i) =>
        i === idx
          ? typeof updater === "function"
            ? updater(q)
            : { ...q, ...updater }
          : q
      ),
    }));
  };

  const handleQuestionTypeChange = (idx, nextType) => {
    updateQuestion(idx, (q) => {
      const needsStarterOptions =
        (nextType === "choice" || nextType === "mcq") &&
        (!q.options || q.options.length === 0);
      return {
        ...q,
        questionType: nextType,
        options: needsStarterOptions
          ? [
              { value: "Yes", label: "Yes", hint: "" },
              { value: "No", label: "No", hint: "" },
            ]
          : q.options || [],
      };
    });
  };

  const addQuestion = () => {
    const nextIdx = quizForm.questions.length;
    const row = buildNewQuestionRow(nextIdx, isFirMode);
    setQuizForm((prev) => ({
      ...prev,
      questions: [...prev.questions, row],
    }));
    setExpandedMap((prev) => ({ ...prev, [nextIdx]: true }));
  };

  const moveQuestion = (idx, direction) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= quizForm.questions.length) return;
    setQuizForm((prev) => {
      const next = [...prev.questions];
      const [moved] = next.splice(idx, 1);
      next.splice(targetIdx, 0, moved);
      return {
        ...prev,
        questions: next.map((q, i) => ({
          ...q,
          number: i + 1,
          label: isFirMode ? `Q${i + 1}` : q.label,
        })),
      };
    });
    setExpandedMap((prev) => ({
      ...prev,
      [idx]: Boolean(prev[targetIdx]),
      [targetIdx]: Boolean(prev[idx]),
    }));
  };

  const removeQuestion = (idx) => {
    if (quizForm.questions.length <= 1) return;
    setQuizForm((prev) => ({
      ...prev,
      questions: prev.questions
        .filter((_, i) => i !== idx)
        .map((q, i) => ({
          ...q,
          number: i + 1,
          label: isFirMode ? `Q${i + 1}` : q.label,
        })),
    }));
  };

  const addOption = (qIdx) => {
    updateQuestion(qIdx, (q) => ({
      ...q,
      options: [
        ...(q.options || []),
        {
          value: `Option ${(q.options || []).length + 1}`,
          label: `Option ${(q.options || []).length + 1}`,
          hint: "",
        },
      ],
    }));
  };

  const updateOption = (qIdx, optIdx, field, value) => {
    updateQuestion(qIdx, (q) => ({
      ...q,
      options: (q.options || []).map((opt, i) => {
        if (i !== optIdx) return opt;
        if (field === "label") {
          return { ...opt, label: value, value };
        }
        return { ...opt, [field]: value };
      }),
    }));
  };

  const removeOption = (qIdx, optIdx) => {
    updateQuestion(qIdx, (q) => ({
      ...q,
      options: (q.options || []).filter((_, i) => i !== optIdx),
    }));
  };

  const addIdealPoint = (qIdx) => {
    updateQuestion(qIdx, (q) => ({
      ...q,
      idealPoints: [
        ...(q.idealPoints || []),
        {
          id: `pt_${Date.now().toString(36)}`,
          critical: false,
          text: "",
          keywordsText: "",
        },
      ],
    }));
  };

  const updateIdealPoint = (qIdx, ptIdx, field, value) => {
    updateQuestion(qIdx, (q) => ({
      ...q,
      idealPoints: (q.idealPoints || []).map((pt, i) =>
        i === ptIdx ? { ...pt, [field]: value } : pt
      ),
    }));
  };

  const removeIdealPoint = (qIdx, ptIdx) => {
    updateQuestion(qIdx, (q) => ({
      ...q,
      idealPoints: (q.idealPoints || []).filter((_, i) => i !== ptIdx),
    }));
  };

  const addSubQuestion = (qIdx) => {
    updateQuestion(qIdx, (q) => {
      const nextKey = String.fromCharCode(97 + (q.subQuestions || []).length);
      return {
        ...q,
        subQuestions: [
          ...(q.subQuestions || []),
          {
            key: nextKey,
            prompt: "",
            critical: false,
            ideal: "",
            keywordsText: "",
          },
        ],
      };
    });
  };

  const updateSubQuestion = (qIdx, sqIdx, field, value) => {
    updateQuestion(qIdx, (q) => ({
      ...q,
      subQuestions: (q.subQuestions || []).map((sq, i) =>
        i === sqIdx ? { ...sq, [field]: value } : sq
      ),
    }));
  };

  const removeSubQuestion = (qIdx, sqIdx) => {
    updateQuestion(qIdx, (q) => ({
      ...q,
      subQuestions: (q.subQuestions || []).filter((_, i) => i !== sqIdx),
    }));
  };

  return (
    <div className="adm-modal-backdrop" role="dialog" aria-modal="true">
      <div className="adm-modal adm-modal-xl">
        <div className="adm-modal-head">
          <div>
            <h3>
              {editingQuizId
                ? isFirMode
                  ? "Edit FIR Pre-Registration Quiz"
                  : isSocMode
                    ? "Edit SOC Module (Case 1) Questions"
                    : "Edit Assessment & Questions"
                : "Create Assessment"}
            </h3>
            <p className="adm-subtext">
              {isFirMode
                ? "Changes saved here immediately update the live FIR Pre-Registration Quiz."
                : isSocMode
                  ? "Edit SOC Q1–Q16 prompts, stage info, options, ideal points, or add new questions. Changes sync live to the SOC Quiz."
                  : "Configure assessment metadata and questions."}
            </p>
          </div>
          <button type="button" className="adm-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form className="adm-form" onSubmit={onSave}>
          <div className="adm-form-grid">
            <div className="adm-field">
              <label>Assessment Name</label>
              <input
                type="text"
                value={quizForm.assessmentName}
                onChange={(e) =>
                  setQuizForm((p) => ({ ...p, assessmentName: e.target.value }))
                }
                required
              />
            </div>
            <div className="adm-field">
              <label>Status</label>
              <select
                value={quizForm.status}
                onChange={(e) =>
                  setQuizForm((p) => ({ ...p, status: e.target.value }))
                }
              >
                <option value="published">Published (Live)</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div className="adm-field">
              <label>Duration (minutes)</label>
              <input
                type="number"
                min={1}
                value={quizForm.durationMinutes}
                onChange={(e) =>
                  setQuizForm((p) => ({
                    ...p,
                    durationMinutes: Number(e.target.value),
                  }))
                }
              />
            </div>
            <div className="adm-field">
              <label>Total Marks / Pass %</label>
              <div className="adm-inline-two">
                <input
                  type="number"
                  min={1}
                  value={quizForm.totalMarks}
                  onChange={(e) =>
                    setQuizForm((p) => ({
                      ...p,
                      totalMarks: Number(e.target.value),
                    }))
                  }
                />
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={quizForm.passingPercentage}
                  onChange={(e) =>
                    setQuizForm((p) => ({
                      ...p,
                      passingPercentage: Number(e.target.value),
                    }))
                  }
                />
              </div>
            </div>
          </div>

          <div className="adm-field">
            <label>Description</label>
            <textarea
              rows={2}
              value={quizForm.description}
              onChange={(e) =>
                setQuizForm((p) => ({ ...p, description: e.target.value }))
              }
            />
          </div>

          <div className="adm-q-section">
            <div className="adm-q-head">
              <div>
                <strong>Questions ({quizForm.questions.length})</strong>
                <span className="adm-subtext" style={{ marginLeft: 8 }}>
                  Click any question header to expand or edit
                </span>
              </div>
              <div className="adm-row-actions">
                <button
                  type="button"
                  className="adm-act-btn"
                  onClick={expandAll}
                >
                  Expand All
                </button>
                <button
                  type="button"
                  className="adm-act-btn"
                  onClick={collapseAll}
                >
                  Collapse All
                </button>
                <button
                  type="button"
                  className="adm-outline-btn"
                  onClick={addQuestion}
                >
                  <Plus size={14} />
                  <span>Add Question</span>
                </button>
              </div>
            </div>

            {quizForm.questions.map((q, idx) => {
              const isExpanded = Boolean(expandedMap[idx]);
              const isChoice =
                q.questionType === "choice" || q.questionType === "mcq";
              const isTextInput =
                q.questionType === "bns-input" ||
                q.questionType === "descriptive";
              const isInteractivePreset = INTERACTIVE_QUESTION_TYPES.some(
                (t) => t.value === q.questionType
              );

              return (
                <div
                  key={`${q.questionId}-${idx}`}
                  className={`adm-q-card ${isExpanded ? "expanded" : ""}`}
                >
                  <div className="adm-q-card-header">
                    <button
                      type="button"
                      className="adm-q-toggle"
                      onClick={() => toggleExpanded(idx)}
                    >
                      {isExpanded ? (
                        <ChevronDown size={16} />
                      ) : (
                        <ChevronRight size={16} />
                      )}
                      <span className="adm-q-badge">
                        {isFirMode ? q.label || `Q${idx + 1}` : q.questionId}
                      </span>
                      {!isFirMode && q.stageId ? (
                        <span className="adm-q-stage-tag">
                          Stage {q.stageId}
                        </span>
                      ) : null}
                      <span className="adm-q-type-tag">
                        {QUESTION_TYPE_LABELS[q.questionType] || q.questionType}
                      </span>
                      <span className="adm-q-preview">
                        {q.prompt || "(New question — click to write prompt)"}
                      </span>
                    </button>

                    <div className="adm-row-actions">
                      <button
                        type="button"
                        className="adm-act-btn"
                        disabled={idx === 0}
                        onClick={() => moveQuestion(idx, -1)}
                        title="Move up"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        className="adm-act-btn"
                        disabled={idx === quizForm.questions.length - 1}
                        onClick={() => moveQuestion(idx, 1)}
                        title="Move down"
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        type="button"
                        className="adm-act-btn adm-act-danger"
                        disabled={quizForm.questions.length <= 1}
                        onClick={() => removeQuestion(idx)}
                        title="Remove question"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="adm-q-card-body">
                      {isFirMode ? (
                        <>
                          <div className="adm-form-grid">
                            <div className="adm-field">
                              <label>Step Label</label>
                              <input
                                type="text"
                                value={q.label}
                                onChange={(e) =>
                                  updateQuestion(idx, { label: e.target.value })
                                }
                                placeholder={`Q${idx + 1}`}
                              />
                            </div>
                            <div className="adm-field">
                              <label>Answer Input Type</label>
                              <select
                                value={isChoice ? "choice" : "bns-input"}
                                onChange={(e) =>
                                  handleQuestionTypeChange(idx, e.target.value)
                                }
                              >
                                <option value="bns-input">Text Input Box</option>
                                <option value="choice">
                                  Multiple Choice Options
                                </option>
                              </select>
                            </div>
                          </div>

                          <div className="adm-field">
                            <label>Question Text</label>
                            <textarea
                              rows={2}
                              value={q.prompt}
                              onChange={(e) =>
                                updateQuestion(idx, { prompt: e.target.value })
                              }
                              placeholder="Enter FIR quiz question..."
                              required
                            />
                          </div>

                          {!isChoice ? (
                            <div className="adm-form-grid">
                              <div className="adm-field">
                                <label>Input Placeholder</label>
                                <input
                                  type="text"
                                  value={q.placeholder}
                                  onChange={(e) =>
                                    updateQuestion(idx, {
                                      placeholder: e.target.value,
                                    })
                                  }
                                  placeholder="Type your answer..."
                                />
                              </div>
                              <div className="adm-field">
                                <label>Field Key (auto-sync with FIR Form)</label>
                                <input
                                  type="text"
                                  value={q.questionId}
                                  onChange={(e) =>
                                    updateQuestion(idx, {
                                      questionId: e.target.value,
                                    })
                                  }
                                />
                              </div>
                            </div>
                          ) : (
                            <div className="adm-subbox">
                              <div className="adm-subbox-head">
                                <strong>Choice Options</strong>
                                <button
                                  type="button"
                                  className="adm-outline-btn"
                                  onClick={() => addOption(idx)}
                                >
                                  <Plus size={13} />
                                  <span>Add Option</span>
                                </button>
                              </div>
                              {(q.options || []).map((opt, optIdx) => (
                                <div key={optIdx} className="adm-opt-row">
                                  <input
                                    type="text"
                                    placeholder="Option label (e.g. Yes)"
                                    value={opt.label}
                                    onChange={(e) =>
                                      updateOption(
                                        idx,
                                        optIdx,
                                        "label",
                                        e.target.value
                                      )
                                    }
                                  />
                                  <input
                                    type="text"
                                    placeholder="Hint / subtitle (optional)"
                                    value={opt.hint}
                                    onChange={(e) =>
                                      updateOption(
                                        idx,
                                        optIdx,
                                        "hint",
                                        e.target.value
                                      )
                                    }
                                  />
                                  <button
                                    type="button"
                                    className="adm-act-btn adm-act-danger"
                                    disabled={(q.options || []).length <= 1}
                                    onClick={() => removeOption(idx, optIdx)}
                                    title="Delete option"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </>
                      ) : (
                        <>
                          <div className="adm-form-grid">
                            <div className="adm-field">
                              <label>Question ID</label>
                              <input
                                type="text"
                                value={q.questionId}
                                onChange={(e) =>
                                  updateQuestion(idx, {
                                    questionId: e.target.value,
                                  })
                                }
                                required
                              />
                            </div>
                            <div className="adm-field">
                              <label>Question Type</label>
                              <select
                                value={q.questionType}
                                onChange={(e) =>
                                  handleQuestionTypeChange(idx, e.target.value)
                                }
                              >
                                <option value="free_text">
                                  Free Text (Descriptive / IO Answer)
                                </option>
                                <option value="choice">
                                  Multiple Choice (Radio Cards)
                                </option>
                                <option value="bns-input">Short Text Input</option>
                                <option value="panchanama">
                                  SoC Panchanama Writing
                                </option>
                                {INTERACTIVE_QUESTION_TYPES.map((t) => (
                                  <option key={t.value} value={t.value}>
                                    {t.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="adm-field">
                              <label>Stage</label>
                              <select
                                value={q.stageId}
                                onChange={(e) => {
                                  const nextStageId = Number(e.target.value);
                                  const preset = SOC_STAGE_PRESETS.find(
                                    (s) => s.id === nextStageId
                                  );
                                  updateQuestion(idx, {
                                    stageId: nextStageId,
                                    stageName: preset
                                      ? preset.title
                                      : q.stageName,
                                  });
                                }}
                              >
                                {SOC_STAGE_PRESETS.map((s) => (
                                  <option key={s.id} value={s.id}>
                                    Stage {s.id}: {s.title}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="adm-field">
                              <label>Stage Name (Editable)</label>
                              <input
                                type="text"
                                value={q.stageName}
                                onChange={(e) =>
                                  updateQuestion(idx, {
                                    stageName: e.target.value,
                                  })
                                }
                              />
                            </div>
                            <div className="adm-field">
                              <label>Question Title</label>
                              <input
                                type="text"
                                value={q.title}
                                onChange={(e) =>
                                  updateQuestion(idx, { title: e.target.value })
                                }
                                placeholder="Short title"
                              />
                            </div>
                            <div className="adm-field">
                              <label>Marks</label>
                              <input
                                type="number"
                                min={1}
                                value={q.marks}
                                onChange={(e) =>
                                  updateQuestion(idx, {
                                    marks: Number(e.target.value) || 1,
                                  })
                                }
                              />
                            </div>
                          </div>

                          <div className="adm-field">
                            <label>Question Prompt</label>
                            <textarea
                              rows={3}
                              value={q.prompt}
                              onChange={(e) =>
                                updateQuestion(idx, { prompt: e.target.value })
                              }
                              placeholder="Enter SOC question text..."
                              required
                            />
                          </div>

                          <div className="adm-form-grid">
                            <div className="adm-field">
                              <label>Probationer Sees (Context Banner)</label>
                              <input
                                type="text"
                                value={q.probationerSees}
                                onChange={(e) =>
                                  updateQuestion(idx, {
                                    probationerSees: e.target.value,
                                  })
                                }
                              />
                            </div>
                            <div className="adm-field">
                              <label>Data Carried Forward Note</label>
                              <input
                                type="text"
                                value={q.dataCarriedForward}
                                onChange={(e) =>
                                  updateQuestion(idx, {
                                    dataCarriedForward: e.target.value,
                                  })
                                }
                              />
                            </div>
                          </div>

                          {isInteractivePreset && (
                            <p className="adm-subtext">
                              Note: This question uses its specialized built-in
                              Case 1 interactive workspace. You can edit the
                              prompt/stage/title above, or switch Question Type to
                              Free Text or Multiple Choice to use standard inputs.
                            </p>
                          )}

                          {isTextInput && (
                            <div className="adm-form-grid">
                              <div className="adm-field">
                                <label>Placeholder</label>
                                <input
                                  type="text"
                                  value={q.placeholder}
                                  onChange={(e) =>
                                    updateQuestion(idx, {
                                      placeholder: e.target.value,
                                    })
                                  }
                                />
                              </div>
                              <div className="adm-field">
                                <label>
                                  Expected Answer (optional exact match)
                                </label>
                                <input
                                  type="text"
                                  value={q.correctAnswer}
                                  onChange={(e) =>
                                    updateQuestion(idx, {
                                      correctAnswer: e.target.value,
                                    })
                                  }
                                />
                              </div>
                            </div>
                          )}

                          {isChoice && (
                            <div className="adm-subbox">
                              <div className="adm-subbox-head">
                                <strong>Choice Options</strong>
                                <button
                                  type="button"
                                  className="adm-outline-btn"
                                  onClick={() => addOption(idx)}
                                >
                                  <Plus size={13} />
                                  <span>Add Option</span>
                                </button>
                              </div>
                              {(q.options || []).map((opt, optIdx) => (
                                <div key={optIdx} className="adm-opt-row">
                                  <input
                                    type="text"
                                    placeholder="Option label"
                                    value={opt.label}
                                    onChange={(e) =>
                                      updateOption(
                                        idx,
                                        optIdx,
                                        "label",
                                        e.target.value
                                      )
                                    }
                                  />
                                  <input
                                    type="text"
                                    placeholder="Hint / explanation (optional)"
                                    value={opt.hint}
                                    onChange={(e) =>
                                      updateOption(
                                        idx,
                                        optIdx,
                                        "hint",
                                        e.target.value
                                      )
                                    }
                                  />
                                  <button
                                    type="button"
                                    className="adm-act-btn adm-act-danger"
                                    disabled={(q.options || []).length <= 1}
                                    onClick={() => removeOption(idx, optIdx)}
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              ))}
                              <div className="adm-field" style={{ marginTop: 8 }}>
                                <label>Correct Option Value (optional)</label>
                                <input
                                  type="text"
                                  placeholder="Exact option label/value (leave blank to accept any choice)"
                                  value={q.correctAnswer}
                                  onChange={(e) =>
                                    updateQuestion(idx, {
                                      correctAnswer: e.target.value,
                                    })
                                  }
                                />
                              </div>
                            </div>
                          )}

                          {q.questionType === "sub_questions" && (
                            <div className="adm-subbox">
                              <div className="adm-subbox-head">
                                <strong>Sub-Questions (a–f)</strong>
                                <button
                                  type="button"
                                  className="adm-outline-btn"
                                  onClick={() => addSubQuestion(idx)}
                                >
                                  <Plus size={13} />
                                  <span>Add Sub-Question</span>
                                </button>
                              </div>
                              {(q.subQuestions || []).map((sq, sqIdx) => (
                                <div key={sqIdx} className="adm-subq-row">
                                  <div className="adm-inline-two">
                                    <input
                                      type="text"
                                      placeholder="Key (e.g. a)"
                                      value={sq.key}
                                      onChange={(e) =>
                                        updateSubQuestion(
                                          idx,
                                          sqIdx,
                                          "key",
                                          e.target.value
                                        )
                                      }
                                    />
                                    <label className="adm-checkbox-row">
                                      <input
                                        type="checkbox"
                                        checked={Boolean(sq.critical)}
                                        onChange={(e) =>
                                          updateSubQuestion(
                                            idx,
                                            sqIdx,
                                            "critical",
                                            e.target.checked
                                          )
                                        }
                                      />
                                      <span>Critical Check</span>
                                    </label>
                                  </div>
                                  <input
                                    type="text"
                                    placeholder="Sub-question prompt"
                                    value={sq.prompt}
                                    onChange={(e) =>
                                      updateSubQuestion(
                                        idx,
                                        sqIdx,
                                        "prompt",
                                        e.target.value
                                      )
                                    }
                                  />
                                  <input
                                    type="text"
                                    placeholder="Ideal answer summary"
                                    value={sq.ideal}
                                    onChange={(e) =>
                                      updateSubQuestion(
                                        idx,
                                        sqIdx,
                                        "ideal",
                                        e.target.value
                                      )
                                    }
                                  />
                                  <div className="adm-opt-row">
                                    <input
                                      type="text"
                                      placeholder="Keywords (; separates required groups, , separates synonyms)"
                                      value={sq.keywordsText || ""}
                                      onChange={(e) =>
                                        updateSubQuestion(
                                          idx,
                                          sqIdx,
                                          "keywordsText",
                                          e.target.value
                                        )
                                      }
                                    />
                                    <button
                                      type="button"
                                      className="adm-act-btn adm-act-danger"
                                      onClick={() =>
                                        removeSubQuestion(idx, sqIdx)
                                      }
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          <div className="adm-subbox">
                            <div className="adm-subbox-head">
                              <strong>
                                Ideal Evaluation Points ({(q.idealPoints || []).length})
                              </strong>
                              <button
                                type="button"
                                className="adm-outline-btn"
                                onClick={() => addIdealPoint(idx)}
                              >
                                <Plus size={13} />
                                <span>Add Ideal Point</span>
                              </button>
                            </div>
                            {(q.idealPoints || []).map((pt, ptIdx) => (
                              <div key={ptIdx} className="adm-subq-row">
                                <div className="adm-opt-row">
                                  <label className="adm-checkbox-row">
                                    <input
                                      type="checkbox"
                                      checked={Boolean(pt.critical)}
                                      onChange={(e) =>
                                        updateIdealPoint(
                                          idx,
                                          ptIdx,
                                          "critical",
                                          e.target.checked
                                        )
                                      }
                                    />
                                    <span>Critical</span>
                                  </label>
                                  <input
                                    type="text"
                                    placeholder="Ideal answer point description..."
                                    value={pt.text}
                                    onChange={(e) =>
                                      updateIdealPoint(
                                        idx,
                                        ptIdx,
                                        "text",
                                        e.target.value
                                      )
                                    }
                                  />
                                  <button
                                    type="button"
                                    className="adm-act-btn adm-act-danger"
                                    onClick={() => removeIdealPoint(idx, ptIdx)}
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                                {(q.questionType === "free_text" ||
                                  q.questionType === "panchanama") && (
                                  <input
                                    type="text"
                                    placeholder="Match keywords (; = required group, , = synonyms) — optional"
                                    value={pt.keywordsText || ""}
                                    onChange={(e) =>
                                      updateIdealPoint(
                                        idx,
                                        ptIdx,
                                        "keywordsText",
                                        e.target.value
                                      )
                                    }
                                  />
                                )}
                              </div>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="adm-modal-footer">
            {isBuiltIn && editingQuizId && onResetDefaults && (
              <button
                type="button"
                className="adm-outline-btn"
                disabled={saving}
                onClick={onResetDefaults}
              >
                <RotateCcw size={15} />
                <span>Restore Default Questions</span>
              </button>
            )}
            <button
              type="submit"
              className="adm-primary-btn"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Assessment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AdminQuizEditorModal;

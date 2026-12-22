export const INTERACTIVE_QUESTION_TYPES = [
  { value: "scene_marking", label: "Interactive: Scene Marking (Q3)" },
  { value: "rough_sketch", label: "Interactive: Rough Sketch (Q5)" },
  { value: "collection_table", label: "Interactive: Collection Table (Q6)" },
  { value: "sub_questions", label: "Interactive: Sub-Questions a–f (Q7)" },
  { value: "seizure_memo_review", label: "Interactive: Seizure Memo Review (Q8)" },
  { value: "body_marking", label: "Interactive: Body Injury Marking (Q10)" },
  { value: "inquest_form", label: "Interactive: Inquest Form 72 (Q11)" },
  { value: "dialogue", label: "Interactive: Conclusions Dialogue (Q14)" },
  { value: "letter_of_advice", label: "Interactive: FSL Letter of Advice (Q16)" },
];

export const QUESTION_TYPE_LABELS = {
  "bns-input": "Text Input Box",
  choice: "Multiple Choice",
  mcq: "Multiple Choice",
  free_text: "Free Text (Descriptive)",
  descriptive: "Descriptive",
  panchanama: "Panchanama Writing",
  interactive: "Interactive Stage",
  scene_marking: "Scene Marking",
  rough_sketch: "Rough Sketch",
  collection_table: "Collection Table",
  sub_questions: "Sub-Questions (a–f)",
  seizure_memo_review: "Seizure Memo Review",
  body_marking: "Body Injury Marking",
  inquest_form: "Inquest Form 72",
  dialogue: "Conclusions Dialogue",
  letter_of_advice: "FSL Letter of Advice",
};

export function serializeGroupsToText(groups) {
  if (!Array.isArray(groups) || groups.length === 0) return "";
  return groups
    .map((group) => (Array.isArray(group) ? group.join(", ") : ""))
    .filter(Boolean)
    .join(" ; ");
}

export function parseTextToGroups(text) {
  const raw = String(text || "").trim();
  if (!raw) return [];
  return raw
    .split(";")
    .map((part) =>
      part
        .split(",")
        .map((term) => term.trim())
        .filter(Boolean)
    )
    .filter((group) => group.length > 0);
}

export function normalizeOptionForEditor(opt) {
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
}

export function mapQuestionToEditorRow(q, idx) {
  const rawType = String(q.questionType || "free_text").trim();
  return {
    questionId: String(q.questionId || `Q${idx + 1}`),
    number: q.number || idx + 1,
    label: String(q.label || `Q${idx + 1}`),
    stageId: Number(q.stageId) || 1,
    stageName: String(q.stageName || "Investigation Stage"),
    title: String(q.title || ""),
    prompt: String(q.prompt || ""),
    probationerSees: String(q.probationerSees || ""),
    dataCarriedForward: String(q.dataCarriedForward || ""),
    noteOnScreen: String(q.noteOnScreen || ""),
    placeholder: String(q.placeholder || "Type your answer..."),
    questionType: rawType,
    options: Array.isArray(q.options)
      ? q.options.map(normalizeOptionForEditor)
      : [],
    correctAnswer: String(q.correctAnswer || ""),
    idealPoints: Array.isArray(q.idealPoints)
      ? q.idealPoints.map((pt, ptIdx) => ({
          id: String(pt.id || `pt_${ptIdx + 1}`),
          critical: Boolean(pt.critical),
          text: String(pt.text || ""),
          keywordsText: serializeGroupsToText(pt.groups),
        }))
      : [],
    subQuestions: Array.isArray(q.subQuestions)
      ? q.subQuestions.map((sq, sqIdx) => ({
          key: String(sq.key || String.fromCharCode(97 + sqIdx)),
          prompt: String(sq.prompt || ""),
          critical: Boolean(sq.critical),
          ideal: String(sq.ideal || ""),
          keywordsText: serializeGroupsToText(sq.groups),
        }))
      : [],
    marks: Number(q.marks) || 1,
  };
}

export function mapAssessmentToEditorForm(qz) {
  return {
    slug: qz.slug || "",
    quizKind: qz.quizKind || "custom",
    isBuiltInFirQuiz: Boolean(qz.isBuiltInFirQuiz || qz.slug === "fir-pre-quiz"),
    isBuiltInCase1: Boolean(qz.isBuiltInCase1 || qz.slug === "murder-soc-case-1"),
    assessmentName: qz.assessmentName || "",
    moduleCategory: qz.moduleCategory || "Murder Investigation",
    description: qz.description || "",
    durationMinutes: qz.durationMinutes || 30,
    totalMarks: qz.totalMarks || 10,
    passingPercentage: qz.passingPercentage || 60,
    status: qz.status || "published",
    questions: (qz.questions || []).map(mapQuestionToEditorRow),
  };
}

export function buildNewQuestionRow(index, isFirMode) {
  const qNum = index + 1;
  if (isFirMode) {
    return {
      questionId: `q${qNum}Custom_${Date.now().toString(36)}`,
      number: qNum,
      label: `Q${qNum}`,
      stageId: 1,
      stageName: "FIR Pre-Registration",
      title: `Question ${qNum}`,
      prompt: "",
      probationerSees: "",
      dataCarriedForward: "",
      noteOnScreen: "",
      placeholder: "Type your answer...",
      questionType: "bns-input",
      options: [],
      correctAnswer: "",
      idealPoints: [],
      subQuestions: [],
      marks: 1,
    };
  }

  return {
    questionId: `Q${qNum}`,
    number: qNum,
    label: `Q${qNum}`,
    stageId: 1,
    stageName: "Leaving the police station",
    title: `Question ${qNum}`,
    prompt: "",
    probationerSees: "The question.",
    dataCarriedForward: "",
    noteOnScreen: "",
    placeholder: "Type your answer...",
    questionType: "free_text",
    options: [],
    correctAnswer: "",
    idealPoints: [],
    subQuestions: [],
    marks: 1,
  };
}

export function serializeQuizFormForApi(quizForm) {
  return {
    assessmentName: quizForm.assessmentName,
    moduleCategory: quizForm.moduleCategory,
    description: quizForm.description,
    durationMinutes: Number(quizForm.durationMinutes) || 30,
    totalMarks: Number(quizForm.totalMarks) || quizForm.questions.length || 1,
    passingPercentage: Number(quizForm.passingPercentage) || 60,
    status: quizForm.status,
    questions: (quizForm.questions || []).map((q, idx) => ({
      questionId: String(q.questionId || `Q${idx + 1}`).trim(),
      number: idx + 1,
      label: String(q.label || `Q${idx + 1}`).trim(),
      stageId: Number(q.stageId) || 1,
      stageName: String(q.stageName || "Assessment Stage").trim(),
      title: String(q.title || "").trim(),
      prompt: String(q.prompt || "").trim(),
      probationerSees: String(q.probationerSees || "").trim(),
      dataCarriedForward: String(q.dataCarriedForward || "").trim(),
      noteOnScreen: String(q.noteOnScreen || "").trim(),
      placeholder: String(q.placeholder || "Type your answer...").trim(),
      questionType: q.questionType || "free_text",
      options: (q.options || [])
        .map((opt) => {
          const label = String(opt?.label ?? opt?.value ?? "").trim();
          const value = String(opt?.value ?? opt?.label ?? "").trim();
          return {
            value: value || label,
            label: label || value,
            hint: String(opt?.hint ?? "").trim(),
          };
        })
        .filter((opt) => opt.label || opt.value),
      correctAnswer: String(q.correctAnswer || "").trim(),
      idealPoints: (q.idealPoints || [])
        .filter((pt) => pt && String(pt.text || "").trim())
        .map((pt, ptIdx) => {
          const groups = parseTextToGroups(pt.keywordsText);
          return {
            id: String(pt.id || `pt_${ptIdx + 1}`).trim(),
            critical: Boolean(pt.critical),
            text: String(pt.text).trim(),
            ...(groups.length > 0 ? { groups } : {}),
          };
        }),
      subQuestions: (q.subQuestions || [])
        .filter((sq) => sq && String(sq.prompt || "").trim())
        .map((sq, sqIdx) => {
          const groups = parseTextToGroups(sq.keywordsText);
          return {
            key: String(sq.key || String.fromCharCode(97 + sqIdx)).trim(),
            prompt: String(sq.prompt).trim(),
            critical: Boolean(sq.critical),
            ideal: String(sq.ideal || "").trim(),
            ...(groups.length > 0 ? { groups } : {}),
          };
        }),
      marks: Math.max(1, Number(q.marks) || 1),
    })),
  };
}

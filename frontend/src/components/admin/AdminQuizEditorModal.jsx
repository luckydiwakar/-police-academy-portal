import { X } from "lucide-react";
import QuizQuestionsEditor from "./QuizQuestionsEditor";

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

        <QuizQuestionsEditor
          editingQuizId={editingQuizId}
          quizForm={quizForm}
          setQuizForm={setQuizForm}
          expandedMap={expandedMap}
          setExpandedMap={setExpandedMap}
          saving={saving}
          onSave={onSave}
          onResetDefaults={onResetDefaults}
        />
      </div>
    </div>
  );
}

export default AdminQuizEditorModal;

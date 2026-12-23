import { useState } from "react";
import {
  ArrowLeft,
  Award,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  Camera,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Edit3,
  FilePlus,
  FileSearch,
  FileText,
  Fingerprint,
  Info,
  PlayCircle,
  Plus,
  ShieldCheck,
  Users,
  Video,
  XCircle,
} from "lucide-react";
import {
  ADMIN_CASE_STUDIES,
  MURDER_CASE_CARDS,
  MURDER_MODULES,
} from "./caseCatalogMeta";
import QuizQuestionsEditor from "./QuizQuestionsEditor";
import VideoModuleEditor from "./VideoModuleEditor";

const CATEGORY_ICONS = {
  FilePlus,
  FileSearch,
  ClipboardCheck,
  BriefcaseBusiness,
  Fingerprint,
};

const MODULE_ICONS = {
  "murder-fir": FileText,
  "murder-soc": ClipboardCheck,
  "murder-police-station": Building2,
  "murder-investigation": FileSearch,
  "murder-search-seizure": ShieldCheck,
  "murder-witness-examination": Camera,
  "murder-witness-statements": Users,
  "murder-forensic-reports": Fingerprint,
  "murder-case-study": BookOpen,
};

function formatDate(dateInput) {
  if (!dateInput) return "N/A";
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "N/A";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function AdminCaseWorkspace({
  selectedCaseSlug,
  selectedMurderCaseId,
  selectedModuleSlug,
  onSelectCase,
  onSelectMurderCase,
  onSelectModule,
  videos,
  assessments,
  results,
  firs,
  onOpenTrainingVideo,
  onOpenQuiz,
  onOpenFIRQuiz,
  onOpenFIRs,
  onOpenCreateVideoForCase,
  onOpenCreateQuizForCase,
  onOpenEditVideoModal,
  onOpenEditQuizModal,
  // Inline quiz state/handlers
  inlineQuizId,
  inlineQuizForm,
  setInlineQuizForm,
  inlineQuizExpandedMap,
  setInlineQuizExpandedMap,
  inlineQuizSaving,
  onSaveInlineQuiz,
  onResetInlineQuiz,
  // Inline video state/handlers
  inlineVideoId,
  inlineVideoForm,
  setInlineVideoForm,
  videoSourceMode,
  setVideoSourceMode,
  videoFile,
  videoLocalPreviewUrl,
  videoUploading,
  videoUploadProgress,
  onVideoFileChange,
  onClearVideoFile,
  onSaveInlineVideo,
  onPreviewVideo,
}) {
  const [moduleSubTab, setModuleSubTab] = useState("auto");
  const [comingSoonMurderCase, setComingSoonMurderCase] = useState("");

  const selectedCase =
    ADMIN_CASE_STUDIES.find((c) => c.slug === selectedCaseSlug) || null;

  // LEVEL 1: ALL INVESTIGATION CATEGORY CARDS (MATCHING USER-SIDE INVESTIGATION PAGE)
  if (!selectedCase) {
    return (
      <div className="adm-stack">
        <section className="adm-card">
          <div className="adm-card-head">
            <div>
              <h2>Investigation Categories</h2>
              <p>
                Select an investigation category below to manage its case
                studies, training videos, and quiz assessments.
              </p>
            </div>
          </div>

          <div className="adm-inv-grid">
            {ADMIN_CASE_STUDIES.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.iconName] || FileSearch;
              const isMurder = cat.slug === "murder";
              const catVideosCount = isMurder
                ? videos.filter(
                    (v) =>
                      v.caseStudy === "Murder Investigation" ||
                      String(v.moduleSlug || "").startsWith("murder-")
                  ).length
                : videos.filter((v) => v.caseStudy === cat.category).length;
              const catAssessmentsCount = isMurder
                ? assessments.filter(
                    (a) =>
                      a.moduleCategory === "Murder Investigation" ||
                      a.slug === "fir-pre-quiz" ||
                      a.slug === "murder-soc-case-1"
                  ).length
                : assessments.filter((a) => a.moduleCategory === cat.category)
                    .length;

              return (
                <article
                  key={cat.slug}
                  className={`adm-inv-card card-${cat.color} ${
                    isMurder ? "adm-inv-card-featured" : ""
                  }`}
                  onClick={() => {
                    setModuleSubTab("auto");
                    setComingSoonMurderCase("");
                    onSelectCase(cat.slug);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setModuleSubTab("auto");
                      setComingSoonMurderCase("");
                      onSelectCase(cat.slug);
                    }
                  }}
                >
                  <div className="adm-inv-card-top">
                    <div className="service-icon adm-inv-icon">
                      <Icon size={34} strokeWidth={1.7} />
                    </div>
                    <span
                      className={`adm-pill ${
                        isMurder || catVideosCount + catAssessmentsCount > 0
                          ? "pill-pass"
                          : "pill-user"
                      }`}
                    >
                      {isMurder
                        ? "Murder 1 Active"
                        : catVideosCount + catAssessmentsCount > 0
                          ? "Configured"
                          : "Coming Soon"}
                    </span>
                  </div>

                  <h3>{cat.title}</h3>
                  <p>{cat.description}</p>

                  <div className="adm-case-stats adm-inv-stats">
                    {isMurder ? (
                      <>
                        <span>3 Case Studies</span>
                        <span>{catVideosCount} Videos</span>
                        <span>{catAssessmentsCount} Quizzes</span>
                      </>
                    ) : (
                      <>
                        <span>{catVideosCount} Videos</span>
                        <span>{catAssessmentsCount} Quizzes</span>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    className="adm-inv-manage-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      setModuleSubTab("auto");
                      setComingSoonMurderCase("");
                      onSelectCase(cat.slug);
                    }}
                  >
                    <Edit3 size={15} />
                    <span>
                      {isMurder ? "Manage Murder →" : "Manage Category →"}
                    </span>
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // LEVEL 2B: NON-MURDER INVESTIGATION CATEGORIES
  if (selectedCase.slug !== "murder") {
    const csVideos = videos.filter(
      (v) => v.caseStudy === selectedCase.category
    );
    const csAssessments = assessments.filter(
      (a) => a.moduleCategory === selectedCase.category
    );

    return (
      <div className="adm-stack">
        <div className="adm-nav-bar">
          <button
            type="button"
            className="adm-back-btn"
            onClick={() => onSelectCase(null)}
          >
            <ArrowLeft size={15} />
            <span>Back to Investigation</span>
          </button>

          <div className="adm-breadcrumb">
            <button
              type="button"
              className="adm-crumb-link"
              onClick={() => onSelectCase(null)}
            >
              Investigation
            </button>
            <ChevronRight size={14} />
            <strong>{selectedCase.title}</strong>
          </div>
        </div>

        <section className="adm-card">
          <div className="adm-card-head">
            <div>
              <h2>{selectedCase.title} — Management</h2>
              <p>{selectedCase.description}</p>
            </div>
            <div className="adm-row-actions">
              <button
                type="button"
                className="adm-outline-btn"
                onClick={() => onOpenCreateVideoForCase(selectedCase.category)}
              >
                <Plus size={15} />
                <span>Add Module Video</span>
              </button>
              <button
                type="button"
                className="adm-primary-btn"
                onClick={() => onOpenCreateQuizForCase(selectedCase.category)}
              >
                <Plus size={15} />
                <span>Add Quiz Assessment</span>
              </button>
            </div>
          </div>

          {csVideos.length === 0 && csAssessments.length === 0 ? (
            <div className="adm-coming-soon-box">
              <Clock size={18} />
              <span>
                <strong>Coming Soon.</strong> Built-in training modules for{" "}
                {selectedCase.title} are not configured yet. You can add custom
                videos or quizzes above.
              </span>
            </div>
          ) : (
            <div className="adm-quiz-list">
              {csVideos.map((vid) => (
                <article key={vid._id} className="adm-quiz-item">
                  <div className="adm-quiz-top">
                    <div>
                      <div className="adm-quiz-badges">
                        <span className="adm-pill pill-user">Video</span>
                        <span className="adm-mono">{vid.moduleSlug}</span>
                      </div>
                      <h3>{vid.title}</h3>
                      <p>{vid.description || "Training video module."}</p>
                    </div>
                    <div className="adm-row-actions">
                      <button
                        type="button"
                        className="adm-act-btn"
                        onClick={() => onPreviewVideo(vid)}
                      >
                        <PlayCircle size={15} />
                        <span>Play</span>
                      </button>
                      <button
                        type="button"
                        className="adm-act-btn"
                        onClick={() => onOpenEditVideoModal(vid)}
                      >
                        <Edit3 size={15} />
                        <span>Edit Video</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
              {csAssessments.map((qz) => (
                <article key={qz._id} className="adm-quiz-item">
                  <div className="adm-quiz-top">
                    <div>
                      <div className="adm-quiz-badges">
                        <span className="adm-pill pill-admin">Quiz</span>
                        <span className="adm-mono">{qz.slug}</span>
                      </div>
                      <h3>{qz.assessmentName}</h3>
                      <p>{qz.description || "Custom quiz assessment."}</p>
                    </div>
                    <button
                      type="button"
                      className="adm-act-btn"
                      onClick={() => onOpenEditQuizModal(qz)}
                    >
                      <Edit3 size={15} />
                      <span>Edit Questions</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  // LEVEL 2A: MURDER CASE MANAGEMENT (MURDER 1 / MURDER 2 / MURDER 3)
  if (!selectedMurderCaseId) {
    const firQuiz = assessments.find(
      (a) => a.slug === "fir-pre-quiz" || a.isBuiltInFirQuiz
    );
    const socQuiz = assessments.find(
      (a) => a.slug === "murder-soc-case-1" || a.isBuiltInCase1
    );

    return (
      <div className="adm-stack">
        <div className="adm-nav-bar">
          <button
            type="button"
            className="adm-back-btn"
            onClick={() => {
              setComingSoonMurderCase("");
              onSelectCase(null);
            }}
          >
            <ArrowLeft size={15} />
            <span>Back to Investigation</span>
          </button>

          <div className="adm-breadcrumb">
            <button
              type="button"
              className="adm-crumb-link"
              onClick={() => {
                setComingSoonMurderCase("");
                onSelectCase(null);
              }}
            >
              Investigation
            </button>
            <ChevronRight size={14} />
            <strong>Murder</strong>
          </div>
        </div>

        <section className="adm-card">
          <div className="adm-card-head">
            <div>
              <h2>Murder Case Management</h2>
              <p>
                Select a murder case study to manage its training modules,
                videos, questions, and officer assessments.
              </p>
            </div>
          </div>

          {comingSoonMurderCase && (
            <div className="adm-coming-soon-box" role="status">
              <Clock size={18} />
              <span>
                <strong>{comingSoonMurderCase} — Coming Soon.</strong>{" "}
                Management modules for {comingSoonMurderCase} do not exist yet.
                Select <strong>Murder 1</strong> to manage FIR, SOC, Police
                Station, and all existing Murder modules.
              </span>
            </div>
          )}

          <div className="adm-murder-cases-grid">
            {MURDER_CASE_CARDS.map((mc) => {
              const Icon = CATEGORY_ICONS[mc.iconName] || FileSearch;
              const handleSelectCard = () => {
                if (mc.available) {
                  setComingSoonMurderCase("");
                  setModuleSubTab("auto");
                  onSelectMurderCase(mc.id);
                } else {
                  setComingSoonMurderCase(mc.title);
                }
              };

              return (
                <article
                  key={mc.id}
                  className={`adm-inv-card card-${mc.color} ${
                    mc.available ? "adm-inv-card-featured" : ""
                  }`}
                  onClick={handleSelectCard}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleSelectCard();
                    }
                  }}
                >
                  <div className="adm-inv-card-top">
                    <div className="service-icon adm-inv-icon">
                      <Icon size={36} strokeWidth={1.7} />
                    </div>
                    <span
                      className={`adm-pill ${
                        mc.available ? "pill-pass" : "pill-user"
                      }`}
                    >
                      {mc.available ? "Active" : "Coming Soon"}
                    </span>
                  </div>

                  <h3>{mc.title}</h3>
                  <p>{mc.description}</p>

                  {mc.available ? (
                    <div className="adm-case-stats adm-inv-stats">
                      <span>{MURDER_MODULES.length} Modules</span>
                      <span>
                        FIR ({firQuiz?.questions?.length || 4} Qs)
                      </span>
                      <span>
                        SOC ({socQuiz?.questions?.length || 16} Qs)
                      </span>
                    </div>
                  ) : (
                    <div className="adm-case-stats adm-inv-stats">
                      <span>Not Available Yet</span>
                    </div>
                  )}

                  <button
                    type="button"
                    className="adm-inv-manage-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectCard();
                    }}
                  >
                    {mc.available ? (
                      <>
                        <Edit3 size={15} />
                        <span>Manage Murder 1 →</span>
                      </>
                    ) : (
                      <>
                        <Clock size={15} />
                        <span>Coming Soon</span>
                      </>
                    )}
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // LEVEL 3: MURDER 1 -> EXISTING MURDER MODULES GRID
  const knownSlugs = new Set(MURDER_MODULES.map((m) => m.moduleSlug));
  const extraMurderVideos = videos.filter(
    (v) =>
      (v.caseStudy === "Murder Investigation" ||
        String(v.moduleSlug || "").startsWith("murder-")) &&
      !knownSlugs.has(v.moduleSlug)
  );

  const allMurderModules = [
    ...MURDER_MODULES,
    ...extraMurderVideos.map((v) => ({
      moduleSlug: v.moduleSlug,
      title: v.title,
      subtitle: v.caseStudy || "Murder Investigation Module",
      description: v.description || "Custom training video module.",
      defaultTab: "video",
      color: "blue",
    })),
  ];

  const activeModule =
    allMurderModules.find((m) => m.moduleSlug === selectedModuleSlug) || null;

  if (!activeModule) {
    const customMurderQuizzes = assessments.filter(
      (a) =>
        a.moduleCategory === "Murder Investigation" &&
        a.slug !== "fir-pre-quiz" &&
        a.slug !== "murder-soc-case-1" &&
        !a.isBuiltInFirQuiz &&
        !a.isBuiltInCase1
    );

    return (
      <div className="adm-stack">
        <div className="adm-nav-bar">
          <button
            type="button"
            className="adm-back-btn"
            onClick={() => onSelectMurderCase(null)}
          >
            <ArrowLeft size={15} />
            <span>Back to Murder Cases</span>
          </button>

          <div className="adm-breadcrumb">
            <button
              type="button"
              className="adm-crumb-link"
              onClick={() => onSelectCase(null)}
            >
              Investigation
            </button>
            <ChevronRight size={14} />
            <button
              type="button"
              className="adm-crumb-link"
              onClick={() => onSelectMurderCase(null)}
            >
              Murder
            </button>
            <ChevronRight size={14} />
            <strong>Murder 1</strong>
          </div>
        </div>

        <section className="adm-card">
          <div className="adm-card-head">
            <div>
              <h2>Murder 1 — Module Management</h2>
              <p>
                Select a module card (such as <strong>FIR</strong>,{" "}
                <strong>SOC</strong>, or <strong>Police Station</strong>) to
                manage its videos, questions, options, answers, and submissions.
              </p>
            </div>
            <div className="adm-row-actions">
              <button
                type="button"
                className="adm-outline-btn"
                onClick={() => onOpenCreateVideoForCase("Murder Investigation")}
              >
                <Plus size={15} />
                <span>Add Video Module</span>
              </button>
              <button
                type="button"
                className="adm-primary-btn"
                onClick={() => onOpenCreateQuizForCase("Murder Investigation")}
              >
                <Plus size={15} />
                <span>Add Custom Quiz</span>
              </button>
            </div>
          </div>

          <div className="adm-murder-cases-grid">
            {allMurderModules.map((mod) => {
              const Icon = MODULE_ICONS[mod.moduleSlug] || Video;
              const modVideo = videos.find(
                (v) => v.moduleSlug === mod.moduleSlug
              );
              const modAssessment = mod.assessmentSlug
                ? assessments.find((a) => a.slug === mod.assessmentSlug)
                : null;
              const hasUploadedFile = String(modVideo?.videoUrl || "").startsWith(
                "/uploads/"
              );

              return (
                <article
                  key={mod.moduleSlug}
                  className={`adm-inv-card card-${mod.color} ${
                    mod.moduleSlug === "murder-soc" ||
                    mod.moduleSlug === "murder-fir"
                      ? "adm-inv-card-featured"
                      : ""
                  }`}
                  onClick={() => {
                    setModuleSubTab("auto");
                    onSelectModule(mod.moduleSlug);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setModuleSubTab("auto");
                      onSelectModule(mod.moduleSlug);
                    }
                  }}
                >
                  <div className="adm-inv-card-top">
                    <div className="service-icon adm-inv-icon">
                      <Icon size={32} strokeWidth={1.7} />
                    </div>
                    <div className="adm-module-badges">
                      {modAssessment && (
                        <span className="adm-pill pill-admin">
                          {(modAssessment.questions || []).length} Qs
                        </span>
                      )}
                      <span
                        className={`adm-pill ${
                          modVideo?.isActive !== false
                            ? "pill-pass"
                            : "pill-review"
                        }`}
                      >
                        {modVideo?.isActive !== false ? "Active" : "Hidden"}
                      </span>
                    </div>
                  </div>

                  <h3>{mod.title}</h3>
                  <p>{mod.description}</p>

                  <div className="adm-case-stats adm-inv-stats">
                    <span>
                      Video: {hasUploadedFile ? "Uploaded File" : "Default/URL"}
                    </span>
                    {mod.moduleSlug === "murder-fir" && (
                      <span>{firs.length} FIRs</span>
                    )}
                    {mod.moduleSlug === "murder-soc" && <span>9 Stages</span>}
                  </div>

                  <button
                    type="button"
                    className="adm-inv-manage-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      setModuleSubTab("auto");
                      onSelectModule(mod.moduleSlug);
                    }}
                  >
                    <Edit3 size={15} />
                    <span>Manage {mod.title} →</span>
                  </button>
                </article>
              );
            })}
          </div>
        </section>

        {customMurderQuizzes.length > 0 && (
          <section className="adm-card">
            <div className="adm-card-head">
              <div>
                <h2>Additional Murder Quizzes</h2>
                <p>Custom assessments created under Murder Investigation</p>
              </div>
            </div>
            <div className="adm-quiz-list">
              {customMurderQuizzes.map((qz) => (
                <article key={qz._id} className="adm-quiz-item">
                  <div className="adm-quiz-top">
                    <div>
                      <h3>{qz.assessmentName}</h3>
                      <p>{qz.description || "Custom Murder quiz."}</p>
                      <div className="adm-quiz-meta">
                        <span>{(qz.questions || []).length} Questions</span>
                        <span>{qz.durationMinutes} mins</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="adm-act-btn"
                      onClick={() => onOpenEditQuizModal(qz)}
                    >
                      <Edit3 size={15} />
                      <span>Edit Questions</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  // LEVEL 4: MODULE ADMIN CONTROL PANEL (FIR / SOC / POLICE STATION / OTHER MODULES)
  const isFirModule = activeModule.moduleSlug === "murder-fir";
  const isSocModule = activeModule.moduleSlug === "murder-soc";
  const hasQuiz = Boolean(activeModule.assessmentSlug);

  const effectiveSubTab =
    moduleSubTab === "auto"
      ? hasQuiz
        ? "quiz"
        : "video"
      : moduleSubTab;

  const moduleResults = results.filter((r) => {
    const slug = String(r.moduleSlug || "").toLowerCase();
    const name = String(r.assessmentName || "").toLowerCase();
    if (isSocModule) {
      return slug.includes("soc") || slug === "murder" || name.includes("soc");
    }
    if (isFirModule) {
      return slug.includes("fir") || name.includes("fir");
    }
    return slug === activeModule.moduleSlug;
  });

  const currentModuleVideo = videos.find(
    (v) => v.moduleSlug === activeModule.moduleSlug
  );

  return (
    <div className="adm-stack">
      <div className="adm-nav-bar">
        <button
          type="button"
          className="adm-back-btn"
          onClick={() => onSelectModule(null)}
        >
          <ArrowLeft size={15} />
          <span>Back to Murder 1</span>
        </button>

        <div className="adm-breadcrumb">
          <button
            type="button"
            className="adm-crumb-link"
            onClick={() => onSelectCase(null)}
          >
            Investigation
          </button>
          <ChevronRight size={14} />
          <button
            type="button"
            className="adm-crumb-link"
            onClick={() => onSelectMurderCase(null)}
          >
            Murder
          </button>
          <ChevronRight size={14} />
          <button
            type="button"
            className="adm-crumb-link"
            onClick={() => onSelectModule(null)}
          >
            Murder 1
          </button>
          <ChevronRight size={14} />
          <strong>{activeModule.title}</strong>
        </div>
      </div>

      <section className="adm-card">
        <div className="adm-card-head">
          <div>
            <h2>{activeModule.title} — Admin Management</h2>
            <p>{activeModule.subtitle}</p>
          </div>
          <div className="adm-row-actions">
            {currentModuleVideo && (
              <button
                type="button"
                className="adm-act-btn"
                onClick={() => onPreviewVideo(currentModuleVideo)}
              >
                <PlayCircle size={15} />
                <span>Preview Video</span>
              </button>
            )}
            <button
              type="button"
              className="adm-outline-btn"
              onClick={() => onOpenTrainingVideo?.(activeModule.moduleSlug)}
            >
              <Video size={15} />
              <span>Open Training Video Page</span>
            </button>
            {isFirModule && onOpenFIRQuiz && (
              <button
                type="button"
                className="adm-primary-btn"
                onClick={onOpenFIRQuiz}
              >
                <PlayCircle size={15} />
                <span>Open Live FIR Quiz</span>
              </button>
            )}
            {isSocModule && (
              <button
                type="button"
                className="adm-primary-btn"
                onClick={onOpenQuiz}
              >
                <PlayCircle size={15} />
                <span>Open Live SOC Quiz</span>
              </button>
            )}
          </div>
        </div>

        <div className="adm-module-subtabs" role="tablist">
          {hasQuiz && (
            <button
              type="button"
              role="tab"
              aria-selected={effectiveSubTab === "quiz"}
              className={`adm-module-subtab ${
                effectiveSubTab === "quiz" ? "active" : ""
              }`}
              onClick={() => setModuleSubTab("quiz")}
            >
              <ClipboardCheck size={15} />
              <span>
                {isSocModule
                  ? `SOC Questions (${inlineQuizForm?.questions?.length || 0})`
                  : `FIR Quiz Questions (${inlineQuizForm?.questions?.length || 0})`}
              </span>
            </button>
          )}
          <button
            type="button"
            role="tab"
            aria-selected={effectiveSubTab === "video"}
            className={`adm-module-subtab ${
              effectiveSubTab === "video" ? "active" : ""
            }`}
            onClick={() => setModuleSubTab("video")}
          >
            <Video size={15} />
            <span>Training Video &amp; File Upload</span>
          </button>
          {isSocModule && (
            <button
              type="button"
              role="tab"
              aria-selected={effectiveSubTab === "results"}
              className={`adm-module-subtab ${
                effectiveSubTab === "results" ? "active" : ""
              }`}
              onClick={() => setModuleSubTab("results")}
            >
              <Award size={15} />
              <span>SOC Scores ({moduleResults.length})</span>
            </button>
          )}
          {isFirModule && (
            <button
              type="button"
              role="tab"
              aria-selected={effectiveSubTab === "firs"}
              className={`adm-module-subtab ${
                effectiveSubTab === "firs" ? "active" : ""
              }`}
              onClick={() => setModuleSubTab("firs")}
            >
              <FileText size={15} />
              <span>FIR Submissions ({firs.length})</span>
            </button>
          )}
        </div>
      </section>

      {/* SUB-TAB: INLINE QUIZ EDITOR */}
      {effectiveSubTab === "quiz" && hasQuiz && (
        <section className="adm-card">
          <div className="adm-card-head">
            <div>
              <h2>
                {isSocModule
                  ? "SOC Case 1 Stages, Questions & Answers Editor"
                  : "FIR Pre-Registration Quiz Questions Editor"}
              </h2>
              <p>
                Modify questions, options, correct answers, and stage details
                using the existing live assessment editor.
              </p>
            </div>
          </div>

          {isSocModule && (
            <div className="adm-info-note">
              <Info size={16} />
              <span>
                Stages, prompts, choice options, correct answers/ideal points,
                and Q7 sub-questions are editable below. Interactive scene/body
                diagram images (Q3/Q10) are static Case 1 assets and are not
                backed by an image-editing API.
              </span>
            </div>
          )}

          {inlineQuizId ? (
            <QuizQuestionsEditor
              editingQuizId={inlineQuizId}
              quizForm={inlineQuizForm}
              setQuizForm={setInlineQuizForm}
              expandedMap={inlineQuizExpandedMap}
              setExpandedMap={setInlineQuizExpandedMap}
              saving={inlineQuizSaving}
              onSave={onSaveInlineQuiz}
              onResetDefaults={onResetInlineQuiz}
              saveLabel={
                isSocModule ? "Save SOC Quiz Changes" : "Save FIR Quiz Changes"
              }
            />
          ) : (
            <p className="adm-muted">
              Assessment record is initializing. Click Refresh if not visible
              after restarting the backend server.
            </p>
          )}
        </section>
      )}

      {/* SUB-TAB: INLINE VIDEO FILE UPLOAD & EDITOR */}
      {effectiveSubTab === "video" && (
        <section className="adm-card">
          <div className="adm-card-head">
            <div>
              <h2>{activeModule.title} — Training Video Manager</h2>
              <p>
                Upload a video file directly from your computer or switch to a
                URL/path. Changes apply immediately to {activeModule.title}.
              </p>
            </div>
          </div>

          <VideoModuleEditor
            editingVideoId={inlineVideoId}
            videoForm={inlineVideoForm}
            setVideoForm={setInlineVideoForm}
            videoSourceMode={videoSourceMode}
            setVideoSourceMode={setVideoSourceMode}
            videoFile={videoFile}
            videoLocalPreviewUrl={videoLocalPreviewUrl}
            videoUploading={videoUploading}
            videoUploadProgress={videoUploadProgress}
            onFileChange={onVideoFileChange}
            onClearFile={onClearVideoFile}
            onSubmit={onSaveInlineVideo}
            submitLabel={
              videoFile
                ? `Upload File & Update ${activeModule.title} Video`
                : `Save ${activeModule.title} Video`
            }
          />
        </section>
      )}

      {/* SUB-TAB: SOC SCORES */}
      {effectiveSubTab === "results" && isSocModule && (
        <section className="adm-card">
          <div className="adm-card-head">
            <div>
              <h2>SOC Assessment Attempts</h2>
              <p>All trainee submissions recorded for SOC Case 1</p>
            </div>
          </div>

          {moduleResults.length === 0 ? (
            <p className="adm-muted">No SOC attempts recorded yet.</p>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Officer</th>
                    <th>Assessment</th>
                    <th>Marks</th>
                    <th>Percentage</th>
                    <th>Status</th>
                    <th>Submitted</th>
                  </tr>
                </thead>
                <tbody>
                  {moduleResults.map((r) => (
                    <tr key={r._id}>
                      <td>
                        <strong>{r.user?.fullName || "Officer"}</strong>
                        <div className="adm-subtext">{r.user?.email || ""}</div>
                      </td>
                      <td>{r.assessmentName}</td>
                      <td>
                        {r.obtainedMarks} / {r.totalMarks}
                      </td>
                      <td>
                        <strong>{r.percentage}%</strong>
                      </td>
                      <td>
                        <span
                          className={`adm-pill ${
                            r.passed ? "pill-pass" : "pill-review"
                          }`}
                        >
                          {r.passed ? (
                            <CheckCircle2 size={13} />
                          ) : (
                            <XCircle size={13} />
                          )}
                          <span>{r.passed ? "Passed" : "Needs Review"}</span>
                        </span>
                      </td>
                      <td>{formatDate(r.submittedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* SUB-TAB: FIR SUBMISSIONS */}
      {effectiveSubTab === "firs" && isFirModule && (
        <section className="adm-card">
          <div className="adm-card-head">
            <div>
              <h2>FIR Submissions</h2>
              <p>Formal FIR records registered by trainees</p>
            </div>
            <button
              type="button"
              className="adm-outline-btn"
              onClick={onOpenFIRs}
            >
              <FileText size={15} />
              <span>Open FIR Repository</span>
            </button>
          </div>

          {firs.length === 0 ? (
            <p className="adm-muted">No FIR submissions recorded yet.</p>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>FIR Number</th>
                    <th>Submitted By</th>
                    <th>Police Station / District</th>
                    <th>Quiz Score</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {firs.map((f) => (
                    <tr key={f._id}>
                      <td className="adm-mono">
                        <strong>{f.firNumber}</strong>
                      </td>
                      <td>
                        <strong>{f.user?.fullName || "Officer"}</strong>
                        <div className="adm-subtext">{f.user?.email || ""}</div>
                      </td>
                      <td>
                        {[f.policeStation, f.district]
                          .filter(Boolean)
                          .join(", ") || "—"}
                      </td>
                      <td>{f.quizScore || "Verified"}</td>
                      <td>{formatDate(f.registeredAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default AdminCaseWorkspace;

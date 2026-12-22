import { useState } from "react";
import {
  FileText,
  ShieldCheck,
  User,
  AlertTriangle,
  UploadCloud,
  CheckCircle,
  ArrowLeft,
  ArrowRight,
  Save,
  Send,
  X,
  FileCheck,
  Clock,
  MapPin,
  Calendar,
  Building2,
  RefreshCw,
  Eye,
  Printer,
  Sparkles,
  Info
} from "lucide-react";
import "./FIRForm.css";

const ACCUSED_PHYSICAL_FIELDS = [
  { key: "accusedSex", label: "Sex" },
  { key: "accusedDob", label: "Date or year of birth" },
  { key: "accusedBuild", label: "Build" },
  { key: "accusedHeight", label: "Height (cm)" },
  { key: "accusedComplexion", label: "Complexion" },
  { key: "accusedIdentificationMarks", label: "Identification marks" },
  { key: "accusedDeformities", label: "Deformities or peculiarities" },
  { key: "accusedTeeth", label: "Teeth" },
  { key: "accusedHair", label: "Hair" },
  { key: "accusedEyes", label: "Eyes" },
  { key: "accusedHabits", label: "Habits" },
  { key: "accusedDressHabits", label: "Dress habits" },
  { key: "accusedLanguage", label: "Language or dialect" },
  { key: "accusedBurnMark", label: "Place of burn mark" },
  { key: "accusedLeucoderma", label: "Place of leucoderma" },
  { key: "accusedMole", label: "Place of mole" },
  { key: "accusedScar", label: "Place of scar" },
  { key: "accusedTattoo", label: "Place of tattoo" }
];

// Sample prototype case study data (matching authentic academy case study)
const SAMPLE_PROTOTYPE_DATA = {
  firNumber: "78/2026",
  policeStation: "NPA",
  district: "Rangareddy",
  state: "Telangana",
  year: "2026",
  dateOfIncident: "2026-04-20",
  timeOfIncident: "04:00",
  offenceType: "Murder & Robbery (BNS Sections 101, 103, 303(2), 123)",
  act1: "Bharatiya Nyaya Sanhita, 2023",
  sections1: "101, 103, 303(2), 123",
  act2: "",
  sections2: "",
  act3: "",
  sections3: "",
  otherActsSections: "",
  actsSections: "Bharatiya Nyaya Sanhita, 2023 - Sec 101, 103, 303(2), 123",
  dayOfOccurrence: "Monday",
  infoReceivedDate: "2026-04-20",
  infoReceivedTime: "10:20",
  gdEntryNo: "4",
  gdEntryTime: "10:20",
  informationType: "Written",
  generalDiaryNo: "GD Entry No. 04 / 10:20 hrs",

  complainantName: "Karishma Sundaram",
  fatherOrHusbandName: "Shubham Sundaram",
  dobOrYear: "1998",
  passportNo: "NA",
  passportIssueDate: "NA",
  passportIssuePlace: "NA",
  mobileNumber: "9876543210",
  email: "karishma.sundaram@example.com",
  address: "House No. 101, NPA Colony, Shivarampally, Hyderabad - 500052",
  gender: "Female",
  age: "28",
  nationality: "Indian",
  occupation: "Call centre employee",

  incidentLocation: "House No. 101, NPA Colony, Shivarampally, Hyderabad - 500052",
  distanceDirection: "North East, 2 km",
  outsidePoliceStation: "NA",
  outsideDistrict: "NA",
  dateFrom: "2026-04-20",
  dateTo: "2026-04-20",
  timeFrom: "04:00",
  timeTo: "08:00",
  incidentDescription:
    "Complainant found her parents unconscious at home on returning from her scheduled night shift and immediately called for emergency medical assistance. Cash amounting to Rs 1,00,000 and her father's mobile phone were missing from the bedroom almirah.",
  suspectInfo: "Unknown",
  accusedSex: "NA",
  accusedDob: "NA",
  accusedBuild: "NA",
  accusedHeight: "NA",
  accusedComplexion: "NA",
  accusedIdentificationMarks: "NA",
  accusedDeformities: "NA",
  accusedTeeth: "NA",
  accusedHair: "NA",
  accusedEyes: "NA",
  accusedHabits: "NA",
  accusedDressHabits: "NA",
  accusedLanguage: "NA",
  accusedBurnMark: "NA",
  accusedLeucoderma: "NA",
  accusedMole: "NA",
  accusedScar: "NA",
  accusedTattoo: "NA",
  witnessInfo:
    "Ramesh Verma (Neighbor, House 102, Mob: 9848012345) observed unusual movement near back gate around 05:15 hrs.",
  propertyStolen: "Rs 1,00,000 cash",
  propertyValue: "Rs 1,00,000",
  delayReason: "No delay.",
  inquestReportNo: "NA",
  actionTaken: "Registered the case and directed an officer to take up the investigation",
  actionOffencesSections: "303(2), 123",
  officerDirectedName: "Self (SHO)",
  officerDirectedRank: "Inspector",
  officerDirectedNumber: "",

  supportingDocs: [
    { name: "Emergency_Ambulance_Receipt.pdf", size: "340 KB" },
    { name: "Written_Complaint_Sign.pdf", size: "1.2 MB" }
  ],
  evidenceImages: [],
  additionalNotes:
    "Immediate SOC team dispatched. Forensic fingerprint unit and dog squad summoned. Scene preserved under BNSS Section 176.",

  declarationConfirmed: true,
  readOverConfirmed: true,
  copyFurnished: true,
  officerName: "Sample Probationer",
  officerRank: "Inspector (SHO)",
  badgeNumber: "TS-7821"
};

function generateFIRNumber() {
  const year = new Date().getFullYear();
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `FIR/${year}/NPA/${randomNum}`;
}

function getDefaultFormData() {
  const today = new Date().toISOString().split("T")[0];
  const dayName = new Date().toLocaleDateString("en-US", { weekday: "long" });

  return {
    firNumber: generateFIRNumber(),
    policeStation: "NPA",
    district: "Rangareddy",
    state: "Telangana",
    year: String(new Date().getFullYear()),
    dateOfIncident: today,
    timeOfIncident: "04:00",
    offenceType: "Murder & Robbery (BNS Sec 101, 103, 303(2))",
    act1: "Bharatiya Nyaya Sanhita, 2023",
    sections1: "101, 103, 303(2), 123",
    act2: "",
    sections2: "",
    act3: "",
    sections3: "",
    otherActsSections: "",
    actsSections: "Bharatiya Nyaya Sanhita, 2023 - Sec 101, 103, 303(2), 123",
    dayOfOccurrence: dayName,
    infoReceivedDate: today,
    infoReceivedTime: "10:20",
    gdEntryNo: "4",
    gdEntryTime: "10:20",
    informationType: "Written",
    generalDiaryNo: "GD Entry No. 4 / 10:20 hrs",

    complainantName: "",
    fatherOrHusbandName: "",
    dobOrYear: "",
    passportNo: "",
    passportIssueDate: "",
    passportIssuePlace: "",
    mobileNumber: "",
    email: "",
    address: "",
    gender: "Female",
    age: "",
    nationality: "",
    occupation: "",

    incidentLocation: "",
    distanceDirection: "North East, 2 km",
    outsidePoliceStation: "NA",
    outsideDistrict: "NA",
    dateFrom: today,
    dateTo: today,
    timeFrom: "04:00",
    timeTo: "08:00",
    incidentDescription: "",
    suspectInfo: "",
    accusedSex: "",
    accusedDob: "",
    accusedBuild: "",
    accusedHeight: "",
    accusedComplexion: "",
    accusedIdentificationMarks: "",
    accusedDeformities: "",
    accusedTeeth: "",
    accusedHair: "",
    accusedEyes: "",
    accusedHabits: "",
    accusedDressHabits: "",
    accusedLanguage: "",
    accusedBurnMark: "",
    accusedLeucoderma: "",
    accusedMole: "",
    accusedScar: "",
    accusedTattoo: "",
    witnessInfo: "",
    propertyStolen: "",
    propertyValue: "",
    delayReason: "",
    inquestReportNo: "",
    actionTaken: "",
    actionOffencesSections: "",
    officerDirectedName: "",
    officerDirectedRank: "",
    officerDirectedNumber: "",

    supportingDocs: [],
    evidenceImages: [],
    additionalNotes: "",

    declarationConfirmed: false,
    readOverConfirmed: false,
    copyFurnished: false,
    officerName: "Sample Probationer",
    officerRank: "Inspector",
    badgeNumber: "TS-8842"
  };
}

function buildActsSectionsSummary(data) {
  const parts = [
    data.act1 || data.sections1
      ? [data.act1, data.sections1 ? `Sec ${data.sections1}` : ""].filter(Boolean).join(" - ")
      : "",
    data.act2 || data.sections2
      ? [data.act2, data.sections2 ? `Sec ${data.sections2}` : ""].filter(Boolean).join(" - ")
      : "",
    data.act3 || data.sections3
      ? [data.act3, data.sections3 ? `Sec ${data.sections3}` : ""].filter(Boolean).join(" - ")
      : "",
    data.otherActsSections || ""
  ].filter(Boolean);

  return parts.join("; ");
}

function FIRForm({ onBack, onViewFIRs, quizResult, onSubmitSuccess }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [toast, setToast] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedFIR, setSubmittedFIR] = useState(null);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState(() => {
    const defaults = getDefaultFormData();
    try {
      const savedDraft = localStorage.getItem("svpnpa_fir_draft");
      if (savedDraft) {
        return { ...defaults, ...JSON.parse(savedDraft) };
      }
    } catch {
      // ignore JSON parse error
    }

    const bnsAnswer = String(quizResult?.answers?.q2BnsSection || "").trim();
    if (bnsAnswer && bnsAnswer.toLowerCase() !== "not required") {
      const cleanedSections = bnsAnswer.replace(/^bns\s+/i, "");
      const next = { ...defaults, sections1: cleanedSections };
      next.actsSections = buildActsSectionsSummary(next);
      return next;
    }

    return defaults;
  });

  const showToast = (message, type = "info") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => {
      const next = {
        ...prev,
        [field]: value
      };

      if (field === "dateFrom") {
        next.dateOfIncident = value;
      } else if (field === "timeFrom") {
        next.timeOfIncident = value;
      } else if (field === "gdEntryNo" || field === "gdEntryTime") {
        next.generalDiaryNo = `GD Entry No. ${next.gdEntryNo || "-"} / ${next.gdEntryTime || "--:--"} hrs`;
      } else if (
        ["act1", "sections1", "act2", "sections2", "act3", "sections3", "otherActsSections"].includes(
          field
        )
      ) {
        next.actsSections = buildActsSectionsSummary(next);
      }

      return next;
    });

    if (errors[field]) {
      setErrors(prev => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleFillSample = () => {
    setFormData({
      ...SAMPLE_PROTOTYPE_DATA,
      firNumber: formData.firNumber || generateFIRNumber()
    });
    setErrors({});
    showToast("Filled prototype investigation case data.", "success");
  };

  const handleClearForm = () => {
    localStorage.removeItem("svpnpa_fir_draft");
    setFormData(getDefaultFormData());
    setErrors({});
    setCurrentStep(1);
    showToast("Form cleared.", "info");
  };

  const handleSaveDraft = () => {
    try {
      localStorage.setItem("svpnpa_fir_draft", JSON.stringify(formData));
      showToast("Draft saved successfully to browser storage.", "success");
    } catch {
      showToast("Could not save draft to local storage.", "error");
    }
  };

  // Step-by-step validation
  const validateStep = (step) => {
    const errs = {};

    if (step === 1) {
      if (!formData.district?.trim()) errs.district = "District is required.";
      if (!formData.policeStation?.trim()) errs.policeStation = "Police Station is required.";
      if (!formData.act1?.trim()) errs.act1 = "(i) Act is required.";
      if (!formData.sections1?.trim()) errs.sections1 = "Sections are required.";
      if (!formData.dateFrom) errs.dateFrom = "Date from is required.";
      if (!formData.timeFrom) errs.timeFrom = "Time from is required.";
      if (!formData.incidentLocation?.trim()) errs.incidentLocation = "Place of occurrence address is required.";
    } else if (step === 2) {
      if (!formData.complainantName?.trim()) errs.complainantName = "Complainant Name is required.";
      if (!formData.fatherOrHusbandName?.trim())
        errs.fatherOrHusbandName = "Father's or Husband's name is required.";
      if (!formData.address?.trim()) errs.address = "Address is required.";
    } else if (step === 3) {
      // Step 3 fields (8 to 11) are optional/free-text
    } else if (step === 5) {
      if (!formData.declarationConfirmed) {
        errs.declarationConfirmed =
          "You must confirm the statutory declaration under Section 173 BNSS.";
      }
      if (!formData.officerName?.trim()) errs.officerName = "Officer Name is required.";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(5, prev + 1));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      showToast("Please fill all mandatory fields marked with an asterisk (*).", "error");
    }
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(1, prev - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFileUpload = (e, type) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    if (type === "docs") {
      const newDocs = files.map(f => ({
        name: f.name,
        size: `${Math.round(f.size / 1024)} KB`
      }));
      setFormData(prev => ({
        ...prev,
        supportingDocs: [...prev.supportingDocs, ...newDocs]
      }));
      showToast(`Attached ${files.length} document(s).`, "success");
    } else if (type === "images") {
      const newImages = files.map(f => ({
        name: f.name,
        url: URL.createObjectURL(f),
        size: `${Math.round(f.size / 1024)} KB`
      }));
      setFormData(prev => ({
        ...prev,
        evidenceImages: [...prev.evidenceImages, ...newImages]
      }));
      showToast(`Uploaded ${files.length} evidence photo(s).`, "success");
    }
  };

  const removeDoc = (index) => {
    setFormData(prev => ({
      ...prev,
      supportingDocs: prev.supportingDocs.filter((_, i) => i !== index)
    }));
  };

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      evidenceImages: prev.evidenceImages.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateStep(5)) {
      showToast("Please verify and check the declaration before submitting.", "error");
      return;
    }

    setIsSubmitting(true);

    const newRecord = {
      ...formData,
      id: formData.firNumber,
      registeredAt: new Date().toISOString(),
      status: "Registered",
      investigationStage: "Initial Assessment Completed",
      quizScore: quizResult ? `${quizResult.percentage}%` : "Verified",
      submittedBy: formData.officerName || "Probationer Officer"
    };

    setTimeout(() => {
      try {
        const existing = JSON.parse(
          localStorage.getItem("svpnpa_submitted_firs") || "[]"
        );
        const updated = [newRecord, ...existing];
        localStorage.setItem("svpnpa_submitted_firs", JSON.stringify(updated));
        localStorage.removeItem("svpnpa_fir_draft");
      } catch {
        // storage fallback
      }

      setIsSubmitting(false);
      setSubmittedFIR(newRecord);
      onSubmitSuccess?.(newRecord);
      showToast("FIR Registered successfully under Section 173 BNSS!", "success");
    }, 700);
  };

  // Steps configuration
  const steps = [
    { num: 1, label: "FIR Info", icon: Building2 },
    { num: 2, label: "Complainant", icon: User },
    { num: 3, label: "Incident Details", icon: AlertTriangle },
    { num: 4, label: "Evidence & Docs", icon: UploadCloud },
    { num: 5, label: "Review & Submit", icon: FileCheck }
  ];

  const progressPercent = Math.round((currentStep / 5) * 100);

  // Success Screen
  if (submittedFIR) {
    return (
      <div className="fir-page">
        <div className="fir-container">
          <div className="fir-success-card">
            <div className="fir-success-badge">
              <CheckCircle size={44} strokeWidth={2} />
            </div>

            <span className="fir-category-eyebrow">
              <ShieldCheck size={16} /> FIRST INFORMATION REPORT REGISTERED
            </span>

            <h2>FIR Registered Successfully</h2>
            <p className="fir-success-desc">
              Your First Information Report has been formally entered into the police
              station record repository under Section 173 of Bharatiya Nagarik Suraksha
              Sanhita (BNSS), 2023.
            </p>

            <div className="fir-certificate-box">
              <div className="fir-cert-header">
                <div>
                  <span className="cert-subtitle">CENTRAL CRIME REGISTRY RECORD</span>
                  <h3>{submittedFIR.firNumber}</h3>
                </div>
                <span className="cert-status-pill">Active Investigation</span>
              </div>

              <div className="fir-cert-grid">
                <div>
                  <span className="cert-label">Police Station</span>
                  <strong>{submittedFIR.policeStation}</strong>
                </div>
                <div>
                  <span className="cert-label">District & State</span>
                  <strong>{submittedFIR.district}, {submittedFIR.state}</strong>
                </div>
                <div>
                  <span className="cert-label">Complainant</span>
                  <strong>{submittedFIR.complainantName}</strong>
                </div>
                <div>
                  <span className="cert-label">Contact</span>
                  <strong>+91 {submittedFIR.mobileNumber}</strong>
                </div>
                <div>
                  <span className="cert-label">Date of Incident</span>
                  <strong>{submittedFIR.dateOfIncident} ({submittedFIR.timeOfIncident})</strong>
                </div>
                <div>
                  <span className="cert-label">Registration Timestamp</span>
                  <strong>{new Date(submittedFIR.registeredAt).toLocaleString("en-IN")}</strong>
                </div>
                <div className="cert-full-span">
                  <span className="cert-label">Offence & Sections</span>
                  <strong>{submittedFIR.actsSections}</strong>
                </div>
                <div className="cert-full-span">
                  <span className="cert-label">Place of Occurrence</span>
                  <p>{submittedFIR.incidentLocation}</p>
                </div>
              </div>

              <div className="fir-cert-footer">
                <div>
                  <span className="cert-label">Officer In Charge</span>
                  <p>{submittedFIR.officerName} ({submittedFIR.officerRank})</p>
                </div>
                <div className="cert-seal">
                  <span>OFFICIAL SEAL</span>
                  <strong>SVPNPA POLICE DEPT</strong>
                </div>
              </div>
            </div>

            <div className="fir-success-actions">
              <button
                type="button"
                className="btn-primary-fir"
                onClick={() => onViewFIRs?.(submittedFIR.firNumber)}
              >
                <Eye size={18} /> View in FIR Repository
              </button>

              <button
                type="button"
                className="btn-secondary-fir"
                onClick={() => window.print()}
              >
                <Printer size={18} /> Print FIR Acknowledgment
              </button>

              <button
                type="button"
                className="btn-outline-fir"
                onClick={() => {
                  setSubmittedFIR(null);
                  handleClearForm();
                }}
              >
                <RefreshCw size={17} /> Register Another FIR
              </button>

              <button
                type="button"
                className="btn-text-fir"
                onClick={onBack}
              >
                <ArrowLeft size={16} /> Return to Case Study
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fir-page">
      {/* Toast Notification */}
      {toast && (
        <div className={`fir-toast ${toast.type}`}>
          {toast.type === "success" && <CheckCircle size={18} />}
          {toast.type === "error" && <AlertTriangle size={18} />}
          {toast.type === "info" && <Info size={18} />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Top Police Authority Header */}
      <header className="fir-top-bar">
        <div className="fir-top-inner">
          <div className="fir-brand-lockup">
            <div className="fir-emblem-wrap">
              <img src="/emblem.svg" alt="Government Emblem" />
            </div>
            <div className="fir-titles">
              <span>GOVERNMENT OF INDIA · MINISTRY OF HOME AFFAIRS</span>
              <h1>Sardar Vallabhbhai Patel National Police Academy</h1>
              <p>Online Crime Registration & Statutory FIR Submission System (Sec. 173 BNSS)</p>
            </div>
          </div>

          <div className="fir-top-actions">
            <button
              type="button"
              className="fir-header-btn outline"
              onClick={handleFillSample}
              title="Auto-fill with sample investigation case study"
            >
              <Sparkles size={16} /> Auto-fill Sample Case
            </button>
            <button
              type="button"
              className="fir-header-btn secondary"
              onClick={onViewFIRs}
            >
              <Eye size={16} /> View All FIRs
            </button>
            <button
              type="button"
              className="fir-header-btn back"
              onClick={onBack}
            >
              <ArrowLeft size={16} /> Back
            </button>
          </div>
        </div>
      </header>

      <main className="fir-container">
        {/* Quiz Verification Banner if coming from quiz */}
        {quizResult && (
          <div className="fir-quiz-banner">
            <div className="fir-quiz-badge">
              <ShieldCheck size={22} />
            </div>
            <div>
              {quizResult.assessmentType === "fir-pre-quiz" && quizResult.answers ? (
                <>
                  <strong>{quizResult.assessmentName || "FIR Pre-Registration Quiz Completed"}</strong>
                  <p>
                    {Array.isArray(quizResult.answerSummaries) &&
                    quizResult.answerSummaries.length > 0
                      ? quizResult.answerSummaries
                          .map((item) => `${item.label}: ${item.answer}`)
                          .join(" · ")
                      : `Other PS Witness: ${quizResult.answers.q1WitnessAnotherStation} · BNS Section: ${quizResult.answers.q2BnsSection} · Offence: ${quizResult.answers.q3OffenceCategory} · Assistance: ${quizResult.answers.q4RequireAssistance}`}
                    . Proceeding with formal FIR registration under Section 173 BNSS.
                  </p>
                </>
              ) : (
                <>
                  <strong>Assessment Completed: Murder Investigation Case</strong>
                  <p>
                    Scored {quizResult.percentage}% in the written module assessment.
                    Proceeding with formal First Information Report (FIR) registration under Section 173 BNSS.
                  </p>
                </>
              )}
            </div>
            <span className="fir-status-tag">Verified</span>
          </div>
        )}

        {/* Step Progress Card */}
        <section className="fir-stepper-card">
          <div className="fir-stepper-header">
            <div>
              <span className="fir-category-eyebrow">STEP {currentStep} OF 5</span>
              <h2>{steps[currentStep - 1].label}</h2>
            </div>
            <div className="fir-progress-stat">
              <strong>{progressPercent}%</strong>
              <span>Completed</span>
            </div>
          </div>

          <div className="fir-stepper-bar">
            <div
              className="fir-stepper-fill"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="fir-stepper-steps">
            {steps.map(step => {
              const StepIcon = step.icon;
              const isDone = currentStep > step.num;
              const isCurrent = currentStep === step.num;

              return (
                <button
                  type="button"
                  key={step.num}
                  className={`fir-step-tab ${isDone ? "done" : ""} ${isCurrent ? "current" : ""}`}
                  onClick={() => {
                    if (isDone || isCurrent) setCurrentStep(step.num);
                  }}
                  disabled={!isDone && !isCurrent}
                >
                  <span className="step-circle">
                    {isDone ? <CheckCircle size={15} /> : <StepIcon size={15} />}
                  </span>
                  <span className="step-text">{step.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Form Body */}
        <form className="fir-main-form" onSubmit={handleSubmit} noValidate>
          {/* STEP 1: FIR Information */}
          {currentStep === 1 && (
            <div className="fir-form-card">
              {/* 1. District, Police Station, Year, FIR No., Date */}
              <div className="fir-meta-grid">
                <div className="fir-field">
                  <label>
                    1. District <span className="req">*</span>
                  </label>
                  <div className="fir-input-wrap">
                    <MapPin size={17} />
                    <input
                      type="text"
                      value={formData.district}
                      onChange={e => handleInputChange("district", e.target.value)}
                      placeholder="e.g. Rangareddy"
                      required
                    />
                  </div>
                  {errors.district && <p className="fir-error-text">{errors.district}</p>}
                </div>

                <div className="fir-field">
                  <label>
                    Police Station <span className="req">*</span>
                  </label>
                  <div className="fir-input-wrap">
                    <Building2 size={17} />
                    <input
                      type="text"
                      value={formData.policeStation}
                      onChange={e => handleInputChange("policeStation", e.target.value)}
                      placeholder="e.g. NPA"
                      required
                    />
                  </div>
                  {errors.policeStation && <p className="fir-error-text">{errors.policeStation}</p>}
                </div>

                <div className="fir-field">
                  <label>Year</label>
                  <input
                    type="text"
                    className="fir-input"
                    value={formData.year}
                    onChange={e => handleInputChange("year", e.target.value)}
                    placeholder="e.g. 2026"
                  />
                </div>

                <div className="fir-field">
                  <label>FIR No.</label>
                  <input
                    type="text"
                    className="fir-input"
                    value={formData.firNumber}
                    onChange={e => handleInputChange("firNumber", e.target.value)}
                    placeholder="e.g. 78/2026"
                  />
                </div>

                <div className="fir-field">
                  <label>Date</label>
                  <div className="fir-input-wrap">
                    <Calendar size={17} />
                    <input
                      type="date"
                      value={formData.dateOfIncident}
                      onChange={e => handleInputChange("dateOfIncident", e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="fir-section-header">
                <div>
                  <span className="fir-badge-pill">Section A · Sec. 173 BNSS</span>
                  <h3>First Information Report</h3>
                  <p>Under Section 173 of BNSS. Sample answers are filled in for the prototype.</p>
                </div>
                <div className="auto-fir-badge">
                  <span>FIR Number</span>
                  <strong>{formData.firNumber}</strong>
                </div>
              </div>

              {/* 2. Acts and sections */}
              <div className="fir-sub-section">
                <div className="fir-sub-heading">
                  <span className="fir-sub-num">2</span>
                  <h4>Acts and sections</h4>
                </div>

                <div className="fir-grid-2">
                  <div className="fir-field">
                    <label>
                      (i) Act <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className="fir-input"
                      value={formData.act1}
                      onChange={e => handleInputChange("act1", e.target.value)}
                      placeholder="e.g. Bharatiya Nyaya Sanhita, 2023"
                      required
                    />
                    {errors.act1 && <p className="fir-error-text">{errors.act1}</p>}
                  </div>

                  <div className="fir-field">
                    <label>
                      Sections <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className="fir-input"
                      value={formData.sections1}
                      onChange={e => handleInputChange("sections1", e.target.value)}
                      placeholder="e.g. 101, 103, 303(2), 123"
                      required
                    />
                    {errors.sections1 && <p className="fir-error-text">{errors.sections1}</p>}
                  </div>

                  <div className="fir-field">
                    <label>(ii) Act</label>
                    <input
                      type="text"
                      className="fir-input"
                      value={formData.act2}
                      onChange={e => handleInputChange("act2", e.target.value)}
                      placeholder="Optional Act"
                    />
                  </div>

                  <div className="fir-field">
                    <label>Sections</label>
                    <input
                      type="text"
                      className="fir-input"
                      value={formData.sections2}
                      onChange={e => handleInputChange("sections2", e.target.value)}
                      placeholder="Optional Sections"
                    />
                  </div>

                  <div className="fir-field">
                    <label>(iii) Act</label>
                    <input
                      type="text"
                      className="fir-input"
                      value={formData.act3}
                      onChange={e => handleInputChange("act3", e.target.value)}
                      placeholder="Optional Act"
                    />
                  </div>

                  <div className="fir-field">
                    <label>Sections</label>
                    <input
                      type="text"
                      className="fir-input"
                      value={formData.sections3}
                      onChange={e => handleInputChange("sections3", e.target.value)}
                      placeholder="Optional Sections"
                    />
                  </div>

                  <div className="fir-field full-width">
                    <label>(iv) Other acts and sections</label>
                    <input
                      type="text"
                      className="fir-input"
                      value={formData.otherActsSections}
                      onChange={e => handleInputChange("otherActsSections", e.target.value)}
                      placeholder="Other applicable acts and sections (if any)"
                    />
                  </div>
                </div>
              </div>

              {/* 3. Occurrence and receipt of information */}
              <div className="fir-sub-section">
                <div className="fir-sub-heading">
                  <span className="fir-sub-num">3</span>
                  <h4>Occurrence and receipt of information</h4>
                </div>

                <div className="fir-grid-3">
                  <div className="fir-field">
                    <label>(a) Day of occurrence</label>
                    <input
                      type="text"
                      className="fir-input"
                      value={formData.dayOfOccurrence}
                      onChange={e => handleInputChange("dayOfOccurrence", e.target.value)}
                      placeholder="e.g. Monday"
                    />
                  </div>

                  <div className="fir-field">
                    <label>
                      Date from <span className="req">*</span>
                    </label>
                    <div className="fir-input-wrap">
                      <Calendar size={17} />
                      <input
                        type="date"
                        value={formData.dateFrom}
                        onChange={e => handleInputChange("dateFrom", e.target.value)}
                        required
                      />
                    </div>
                    {errors.dateFrom && <p className="fir-error-text">{errors.dateFrom}</p>}
                  </div>

                  <div className="fir-field">
                    <label>Date to</label>
                    <div className="fir-input-wrap">
                      <Calendar size={17} />
                      <input
                        type="date"
                        value={formData.dateTo}
                        onChange={e => handleInputChange("dateTo", e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="fir-field">
                    <label>
                      Time from <span className="req">*</span>
                    </label>
                    <div className="fir-input-wrap">
                      <Clock size={17} />
                      <input
                        type="time"
                        value={formData.timeFrom}
                        onChange={e => handleInputChange("timeFrom", e.target.value)}
                        required
                      />
                    </div>
                    {errors.timeFrom && <p className="fir-error-text">{errors.timeFrom}</p>}
                  </div>

                  <div className="fir-field">
                    <label>Time to</label>
                    <div className="fir-input-wrap">
                      <Clock size={17} />
                      <input
                        type="time"
                        value={formData.timeTo}
                        onChange={e => handleInputChange("timeTo", e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="fir-field">
                    <label>(b) Information received: date</label>
                    <div className="fir-input-wrap">
                      <Calendar size={17} />
                      <input
                        type="date"
                        value={formData.infoReceivedDate}
                        onChange={e => handleInputChange("infoReceivedDate", e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="fir-field">
                    <label>Time</label>
                    <div className="fir-input-wrap">
                      <Clock size={17} />
                      <input
                        type="time"
                        value={formData.infoReceivedTime}
                        onChange={e => handleInputChange("infoReceivedTime", e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="fir-field">
                    <label>(c) General Diary reference: entry no.</label>
                    <input
                      type="text"
                      className="fir-input"
                      value={formData.gdEntryNo}
                      onChange={e => handleInputChange("gdEntryNo", e.target.value)}
                      placeholder="e.g. 4"
                    />
                  </div>

                  <div className="fir-field">
                    <label>Time</label>
                    <div className="fir-input-wrap">
                      <Clock size={17} />
                      <input
                        type="time"
                        value={formData.gdEntryTime}
                        onChange={e => handleInputChange("gdEntryTime", e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 4. Type of information */}
              <div className="fir-sub-section">
                <div className="fir-sub-heading">
                  <span className="fir-sub-num">4</span>
                  <h4>Type of information</h4>
                </div>

                <div className="fir-field">
                  <label>
                    Type of information <span className="req">*</span>
                  </label>
                  <select
                    className="fir-select"
                    value={formData.informationType}
                    onChange={e => handleInputChange("informationType", e.target.value)}
                  >
                    <option value="Written">Written</option>
                    <option value="Oral">Oral</option>
                  </select>
                </div>
              </div>

              {/* 5. Place of occurrence */}
              <div className="fir-sub-section">
                <div className="fir-sub-heading">
                  <span className="fir-sub-num">5</span>
                  <h4>Place of occurrence</h4>
                </div>

                <div className="fir-grid-2">
                  <div className="fir-field full-width">
                    <label>(a) Direction and distance from the police station</label>
                    <input
                      type="text"
                      className="fir-input"
                      value={formData.distanceDirection}
                      onChange={e => handleInputChange("distanceDirection", e.target.value)}
                      placeholder="e.g. North East, 2 km"
                    />
                  </div>

                  <div className="fir-field full-width">
                    <label>
                      (b) Address <span className="req">*</span>
                    </label>
                    <div className="fir-input-wrap">
                      <MapPin size={17} />
                      <input
                        type="text"
                        value={formData.incidentLocation}
                        onChange={e => handleInputChange("incidentLocation", e.target.value)}
                        placeholder="e.g. House No. 101, NPA Colony, Shivarampally, Hyderabad - 500052"
                        required
                      />
                    </div>
                    {errors.incidentLocation && (
                      <p className="fir-error-text">{errors.incidentLocation}</p>
                    )}
                  </div>

                  <div className="fir-field">
                    <label>(c) If outside the limits: name of police station</label>
                    <input
                      type="text"
                      className="fir-input"
                      value={formData.outsidePoliceStation}
                      onChange={e => handleInputChange("outsidePoliceStation", e.target.value)}
                      placeholder="e.g. NA"
                    />
                  </div>

                  <div className="fir-field">
                    <label>District</label>
                    <input
                      type="text"
                      className="fir-input"
                      value={formData.outsideDistrict}
                      onChange={e => handleInputChange("outsideDistrict", e.target.value)}
                      placeholder="e.g. NA"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Complainant Details */}
          {currentStep === 2 && (
            <div className="fir-form-card">
              <div className="fir-section-header">
                <div>
                  <span className="fir-badge-pill">Section B</span>
                  <h3>Complainant / Informant &amp; Accused Particulars</h3>
                  <p>Accurate verification of complainant and accused particulars is required under law.</p>
                </div>
              </div>

              {/* 6. Complainant or informant */}
              <div className="fir-sub-section">
                <div className="fir-sub-heading">
                  <span className="fir-sub-num">6</span>
                  <h4>Complainant or informant</h4>
                </div>

                <div className="fir-grid-3">
                  <div className="fir-field">
                    <label>
                      (a) Name <span className="req">*</span>
                    </label>
                    <div className="fir-input-wrap">
                      <User size={17} />
                      <input
                        type="text"
                        value={formData.complainantName}
                        onChange={e => handleInputChange("complainantName", e.target.value)}
                        required
                      />
                    </div>
                    {errors.complainantName && (
                      <p className="fir-error-text">{errors.complainantName}</p>
                    )}
                  </div>

                  <div className="fir-field">
                    <label>
                      (b) Father&apos;s or husband&apos;s name <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className="fir-input"
                      value={formData.fatherOrHusbandName}
                      onChange={e => handleInputChange("fatherOrHusbandName", e.target.value)}
                      required
                    />
                    {errors.fatherOrHusbandName && (
                      <p className="fir-error-text">{errors.fatherOrHusbandName}</p>
                    )}
                  </div>

                  <div className="fir-field">
                    <label>(c) Date or year of birth</label>
                    <input
                      type="text"
                      className="fir-input"
                      value={formData.dobOrYear}
                      onChange={e => handleInputChange("dobOrYear", e.target.value)}
                    />
                  </div>

                  <div className="fir-field">
                    <label>(d) Nationality</label>
                    <input
                      type="text"
                      className="fir-input"
                      value={formData.nationality}
                      onChange={e => handleInputChange("nationality", e.target.value)}
                    />
                  </div>

                  <div className="fir-field">
                    <label>(e) Passport no.</label>
                    <input
                      type="text"
                      className="fir-input"
                      value={formData.passportNo}
                      onChange={e => handleInputChange("passportNo", e.target.value)}
                    />
                  </div>

                  <div className="fir-field">
                    <label>Date of issue</label>
                    <input
                      type="text"
                      className="fir-input"
                      value={formData.passportIssueDate}
                      onChange={e => handleInputChange("passportIssueDate", e.target.value)}
                    />
                  </div>

                  <div className="fir-field">
                    <label>Place of issue</label>
                    <input
                      type="text"
                      className="fir-input"
                      value={formData.passportIssuePlace}
                      onChange={e => handleInputChange("passportIssuePlace", e.target.value)}
                    />
                  </div>

                  <div className="fir-field">
                    <label>(f) Occupation</label>
                    <input
                      type="text"
                      className="fir-input"
                      value={formData.occupation}
                      onChange={e => handleInputChange("occupation", e.target.value)}
                    />
                  </div>

                  <div className="fir-field full-width">
                    <label>
                      (g) Address <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className="fir-input"
                      value={formData.address}
                      onChange={e => handleInputChange("address", e.target.value)}
                      required
                    />
                    {errors.address && <p className="fir-error-text">{errors.address}</p>}
                  </div>
                </div>
              </div>

              {/* 7. Known, suspected or unknown accused, with full particulars */}
              <div className="fir-sub-section">
                <div className="fir-sub-heading">
                  <span className="fir-sub-num">7</span>
                  <h4>Known, suspected or unknown accused, with full particulars</h4>
                </div>

                <div className="fir-field full-width">
                  <label>Details of the accused</label>
                  <textarea
                    className="fir-textarea"
                    rows={3}
                    value={formData.suspectInfo}
                    onChange={e => handleInputChange("suspectInfo", e.target.value)}
                  />
                </div>

                <p className="fir-sub-helper">
                  Physical features. Fill these only if the complainant describes the suspect.
                </p>

                <div className="fir-grid-3">
                  {ACCUSED_PHYSICAL_FIELDS.map(field => (
                    <div className="fir-field" key={field.key}>
                      <label>{field.label}</label>
                      <input
                        type="text"
                        className="fir-input"
                        value={formData[field.key]}
                        onChange={e => handleInputChange(field.key, e.target.value)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Incident Details */}
          {currentStep === 3 && (
            <div className="fir-form-card">
              <div className="fir-section-header">
                <div>
                  <span className="fir-badge-pill">Section C</span>
                  <h3>Incident Details</h3>
                  <p>Document delay reasons, involved properties, total value, and inquest/UD reference.</p>
                </div>
              </div>

              {/* 8. Reasons for delay in reporting */}
              <div className="fir-sub-section">
                <div className="fir-sub-heading">
                  <span className="fir-sub-num">8</span>
                  <h4>Reasons for delay in reporting</h4>
                </div>

                <div className="fir-field full-width">
                  <label>Reasons for delay</label>
                  <textarea
                    className="fir-textarea"
                    rows={3}
                    value={formData.delayReason}
                    onChange={e => handleInputChange("delayReason", e.target.value)}
                  />
                </div>
              </div>

              {/* 9. Properties stolen or involved */}
              <div className="fir-sub-section">
                <div className="fir-sub-heading">
                  <span className="fir-sub-num">9</span>
                  <h4>Properties stolen or involved</h4>
                </div>

                <div className="fir-field full-width">
                  <label>Particulars of the property</label>
                  <textarea
                    className="fir-textarea"
                    rows={3}
                    value={formData.propertyStolen}
                    onChange={e => handleInputChange("propertyStolen", e.target.value)}
                  />
                </div>
              </div>

              {/* 10. Total value of the property */}
              <div className="fir-sub-section">
                <div className="fir-sub-heading">
                  <span className="fir-sub-num">10</span>
                  <h4>Total value of the property</h4>
                </div>

                <div className="fir-field full-width">
                  <label>Total value</label>
                  <input
                    type="text"
                    className="fir-input"
                    value={formData.propertyValue}
                    onChange={e => handleInputChange("propertyValue", e.target.value)}
                  />
                </div>
              </div>

              {/* 11. Inquest report or UD case no., if any */}
              <div className="fir-sub-section">
                <div className="fir-sub-heading">
                  <span className="fir-sub-num">11</span>
                  <h4>Inquest report or UD case no., if any</h4>
                </div>

                <div className="fir-field full-width">
                  <label>Inquest report or UD case no.</label>
                  <input
                    type="text"
                    className="fir-input"
                    value={formData.inquestReportNo}
                    onChange={e => handleInputChange("inquestReportNo", e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Supporting Information & Uploads */}
          {currentStep === 4 && (
            <div className="fir-form-card">
              <div className="fir-section-header">
                <div>
                  <span className="fir-badge-pill">Section D</span>
                  <h3>Supporting Evidence &amp; Attachments</h3>
                  <p>Record the complainant&apos;s statement, action taken, and attach supporting evidence.</p>
                </div>
              </div>

              {/* 12. Contents of the complaint or statement of the informant */}
              <div className="fir-sub-section">
                <div className="fir-sub-heading">
                  <span className="fir-sub-num">12</span>
                  <h4>Contents of the complaint or statement of the informant</h4>
                </div>

                <div className="fir-field full-width">
                  <label>Write the complaint as recorded</label>
                  <textarea
                    className="fir-textarea"
                    rows={5}
                    value={formData.incidentDescription}
                    onChange={e => handleInputChange("incidentDescription", e.target.value)}
                  />
                </div>
              </div>

              {/* 13. Action taken */}
              <div className="fir-sub-section">
                <div className="fir-sub-heading">
                  <span className="fir-sub-num">13</span>
                  <h4>Action taken</h4>
                </div>

                <div className="fir-field full-width" style={{ marginBottom: 18 }}>
                  <label>Action</label>
                  <select
                    className="fir-select"
                    value={formData.actionTaken}
                    onChange={e => handleInputChange("actionTaken", e.target.value)}
                  >
                    <option value="">Select action taken</option>
                    <option value="Registered the case and directed an officer to take up the investigation">
                      Registered the case and directed an officer to take up the investigation
                    </option>
                    <option value="Registered the case and took up the investigation myself">
                      Registered the case and took up the investigation myself
                    </option>
                    <option value="Refused investigation under Section 176(1)(b) BNSS">
                      Refused investigation under Section 176(1)(b) BNSS
                    </option>
                    <option value="Transferred to another Police Station on point of jurisdiction">
                      Transferred to another Police Station on point of jurisdiction
                    </option>
                  </select>
                </div>

                <div className="fir-grid-3">
                  <div className="fir-field">
                    <label>Offences under sections</label>
                    <input
                      type="text"
                      className="fir-input"
                      value={formData.actionOffencesSections}
                      onChange={e => handleInputChange("actionOffencesSections", e.target.value)}
                    />
                  </div>

                  <div className="fir-field">
                    <label>Officer directed: name</label>
                    <input
                      type="text"
                      className="fir-input"
                      value={formData.officerDirectedName}
                      onChange={e => handleInputChange("officerDirectedName", e.target.value)}
                    />
                  </div>

                  <div className="fir-field">
                    <label>Rank</label>
                    <input
                      type="text"
                      className="fir-input"
                      value={formData.officerDirectedRank}
                      onChange={e => handleInputChange("officerDirectedRank", e.target.value)}
                    />
                  </div>

                  <div className="fir-field">
                    <label>Number</label>
                    <input
                      type="text"
                      className="fir-input"
                      value={formData.officerDirectedNumber}
                      onChange={e => handleInputChange("officerDirectedNumber", e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="fir-upload-container" style={{ marginTop: 20 }}>
                {/* Documents Upload */}

                {/* Images Upload */}
              </div>

              <div className="fir-field full-width" style={{ marginTop: 24 }}>
                <label>Investigative Directives / Initial Field Notes</label>
                <textarea
                  className="fir-textarea"
                  rows={3}
                  value={formData.additionalNotes}
                  onChange={e => handleInputChange("additionalNotes", e.target.value)}
                  placeholder="Record immediate actions taken: crime scene preservation, forensic team request, witness summons..."
                />
              </div>
            </div>
          )}

          {/* STEP 5: Review & Statutory Declaration */}
          {currentStep === 5 && (
            <div className="fir-form-card">
              <div className="fir-section-header">
                <div>
                  <span className="fir-badge-pill">Section E</span>
                  <h3>Review & Statutory Declaration</h3>
                  <p>Carefully review all recorded particulars before final submission to police record.</p>
                </div>
              </div>

              {/* Review Summary Cards */}
              <div className="fir-review-section">
                <div className="fir-review-card">
                  <div className="review-card-top">
                    <h4>FIR Administration</h4>
                    <button type="button" onClick={() => setCurrentStep(1)}>Edit</button>
                  </div>
                  <div className="review-key-vals">
                    <div><span>FIR No:</span> <strong>{formData.firNumber}</strong></div>
                    <div><span>Police Station:</span> <strong>{formData.policeStation}</strong></div>
                    <div><span>District / State:</span> <strong>{formData.district}, {formData.state}</strong></div>
                    <div><span>Incident Date/Time:</span> <strong>{formData.dateOfIncident} ({formData.timeOfIncident})</strong></div>
                    <div className="full"><span>Offence:</span> <strong>{formData.offenceType}</strong></div>
                  </div>
                </div>

                <div className="fir-review-card">
                  <div className="review-card-top">
                    <h4>Complainant Particulars</h4>
                    <button type="button" onClick={() => setCurrentStep(2)}>Edit</button>
                  </div>
                  <div className="review-key-vals">
                    <div><span>Name:</span> <strong>{formData.complainantName}</strong></div>
                    <div><span>Father/Husband:</span> <strong>{formData.fatherOrHusbandName}</strong></div>
                    <div><span>Mobile:</span> <strong>+91 {formData.mobileNumber}</strong></div>
                    <div><span>Email:</span> <strong>{formData.email}</strong></div>
                    <div><span>Gender / Age:</span> <strong>{formData.gender}, {formData.age} yrs</strong></div>
                    <div className="full"><span>Address:</span> <strong>{formData.address}</strong></div>
                  </div>
                </div>

                <div className="fir-review-card">
                  <div className="review-card-top">
                    <h4>Incident & Property</h4>
                    <button type="button" onClick={() => setCurrentStep(3)}>Edit</button>
                  </div>
                  <div className="review-key-vals">
                    <div className="full"><span>Crime Scene:</span> <strong>{formData.incidentLocation}</strong></div>
                    <div className="full"><span>Statement:</span> <p>{formData.incidentDescription}</p></div>
                    <div className="full"><span>Suspect Info:</span> <strong>{formData.suspectInfo || "Unknown"}</strong></div>
                    <div className="full"><span>Stolen Property:</span> <strong>{formData.propertyStolen || "None reported"} ({formData.propertyValue || "N/A"})</strong></div>
                  </div>
                </div>
              </div>

              {/* Statutory Declaration Checkboxes */}
              <div className="fir-declaration-box">
                <h4>Mandatory Statutory Declarations (Sec. 173 BNSS)</h4>

                <label className="fir-checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.declarationConfirmed}
                    onChange={e => handleInputChange("declarationConfirmed", e.target.checked)}
                  />
                  <span>
                    <strong>Statutory Truth Declaration:</strong> I hereby declare that the particulars
                    provided herein are genuine, correct, and recorded under Section 173 of Bharatiya
                    Nagarik Suraksha Sanhita (BNSS), 2023. <span className="req">*</span>
                  </span>
                </label>
                {errors.declarationConfirmed && (
                  <p className="fir-error-text">{errors.declarationConfirmed}</p>
                )}

                <label className="fir-checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.readOverConfirmed}
                    onChange={e => handleInputChange("readOverConfirmed", e.target.checked)}
                  />
                  <span>
                    The First Information Report has been read over and explained to the informant in their
                    language and admitted by them to be correctly recorded.
                  </span>
                </label>

                <label className="fir-checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.copyFurnished}
                    onChange={e => handleInputChange("copyFurnished", e.target.checked)}
                  />
                  <span>
                    A copy of this FIR is furnished forthwith to the complainant / informant free of cost
                    under Section 173(2) BNSS.
                  </span>
                </label>

                <div className="officer-signature-grid">
                  <div className="fir-field">
                    <label>Investigating / Recording Officer Name <span className="req">*</span></label>
                    <input
                      type="text"
                      className="fir-input"
                      value={formData.officerName}
                      onChange={e => handleInputChange("officerName", e.target.value)}
                      required
                    />
                    {errors.officerName && <p className="fir-error-text">{errors.officerName}</p>}
                  </div>

                  <div className="fir-field">
                    <label>Rank / Designation</label>
                    <input
                      type="text"
                      className="fir-input"
                      value={formData.officerRank}
                      onChange={e => handleInputChange("officerRank", e.target.value)}
                    />
                  </div>

                  <div className="fir-field">
                    <label>Officer Badge / Reg. No.</label>
                    <input
                      type="text"
                      className="fir-input"
                      value={formData.badgeNumber}
                      onChange={e => handleInputChange("badgeNumber", e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Form Bottom Navigation Actions */}
          <div className="fir-form-actions">
            <div className="left-actions">
              <button
                type="button"
                className="btn-outline-action"
                onClick={handleSaveDraft}
              >
                <Save size={16} /> Save Draft
              </button>
              <button
                type="button"
                className="btn-text-action"
                onClick={handleClearForm}
              >
                Reset Form
              </button>
            </div>

            <div className="right-actions">
              {currentStep > 1 && (
                <button
                  type="button"
                  className="btn-secondary-action"
                  onClick={handlePrevious}
                >
                  <ArrowLeft size={16} /> Previous
                </button>
              )}

              {currentStep < 5 ? (
                <button
                  type="button"
                  className="btn-primary-action"
                  onClick={handleNext}
                >
                  Next Step <ArrowRight size={16} />
                </button>
              ) : (
                <button
                  type="submit"
                  className="btn-submit-action"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw size={17} className="spin" /> Registering FIR...
                    </>
                  ) : (
                    <>
                      <Send size={17} /> Formally Submit FIR
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}

export default FIRForm;

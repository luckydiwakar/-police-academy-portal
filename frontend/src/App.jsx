
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";

import AuthPage from "./components/AuthPage";
import AdminLoginPage from "./components/AdminLoginPage";
import AdminDashboard from "./components/AdminDashboard";
import ProfileDashboard from "./components/ProfileDashboard";
import NavbarAccountAction from "./components/NavbarAccountAction";
import MurderPage from "./components/MurderPage";
import TrainingVideo from "./components/TrainingVideo";
import Quiz from "./components/Quiz";
import FIRQuiz from "./components/FIRQuiz";
import FIRForm from "./components/FIRForm";
import ViewFIR from "./components/ViewFIR";

import {
  Search,
  Menu,
  X,
  SunMoon,
  ShieldCheck,
  Home,
  BookOpen,
  FileText,
  FilePlus,
  FileSearch,
  ClipboardCheck,
  BriefcaseBusiness,
} from "lucide-react";

import { API_BASE } from "./config/api";
import "./App.css";

const AUTH_TOKEN_KEY = "svpnpa_auth_token";
const AUTH_USER_KEY = "svpnpa_auth_user";

function readStoredAuth() {
  try {
    const token = localStorage.getItem(AUTH_TOKEN_KEY) || "";
    const rawUser = localStorage.getItem(AUTH_USER_KEY);
    const user = rawUser ? JSON.parse(rawUser) : null;
    if (!token || !user) {
      return { token: "", user: null };
    }
    return { token, user };
  } catch {
    return { token: "", user: null };
  }
}

function saveStoredAuth(token, user) {
  try {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage quota issues cleanly
  }
}

function clearStoredAuth() {
  try {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
  } catch {
    // Ignore storage errors cleanly
  }
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [language, setLanguage] = useState("English");
  const [search, setSearch] = useState("");
  const [activePage, setActivePage] = useState("home");

  // Store authentication state
  const [authToken, setAuthToken] = useState(() => readStoredAuth().token);
  const [authUser, setAuthUser] = useState(() => readStoredAuth().user);
  const [authInitialMode, setAuthInitialMode] = useState("login");
  const [postAuthPage, setPostAuthPage] = useState("murder");

  // Store the training page from which the quiz was opened
  const [previousPage, setPreviousPage] = useState("murder");

  // Store latest quiz result
  const [quizResult, setQuizResult] = useState(null);

  // Store selected FIR to inspect in ViewFIR
  const [selectedFIRNo, setSelectedFIRNo] = useState(null);
  const [viewFirOrigin, setViewFirOrigin] = useState("home");
  const [catalogVideos, setCatalogVideos] = useState([]);
  const [catalogAssessments, setCatalogAssessments] = useState([]);
  const savedQuizAttemptRef = useRef(false);

  const loadTrainingCatalog = useCallback(() => {
    axios
      .get(`${API_BASE}/training/videos`)
      .then((res) => {
        if (res.data?.success && Array.isArray(res.data.videos)) {
          setCatalogVideos(res.data.videos);
        }
      })
      .catch(() => {
        // Fallback to static training topics cleanly when offline
      });

    axios
      .get(`${API_BASE}/training/assessments`)
      .then((res) => {
        if (res.data?.success && Array.isArray(res.data.assessments)) {
          setCatalogAssessments(res.data.assessments);
        }
      })
      .catch(() => {
        // Fallback to static built-in assessments when offline
      });
  }, []);

  useEffect(() => {
    loadTrainingCatalog();
  }, [loadTrainingCatalog]);

  useEffect(() => {
    if (!authToken) return undefined;

    let cancelled = false;
    axios
      .get(`${API_BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${authToken}` },
        withCredentials: true,
      })
      .then((res) => {
        if (!cancelled && res.data?.success && res.data?.user) {
          setAuthUser(res.data.user);
          saveStoredAuth(authToken, res.data.user);
        }
      })
      .catch((err) => {
        if (!cancelled && err.response?.status === 401) {
          clearStoredAuth();
          setAuthToken("");
          setAuthUser(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authToken]);

  const openAuthPage = (mode = "login", redirectTarget = "murder") => {
    setAuthInitialMode(mode);
    setPostAuthPage(redirectTarget);
    setMenuOpen(false);
    setActivePage("auth");
  };

  const openMurderModule = () => {
    if (authUser && authToken) {
      setActivePage("murder");
      return;
    }
    openAuthPage("login", "murder");
  };

  const handleAuthSuccess = ({ user, token }) => {
    saveStoredAuth(token, user);
    setAuthToken(token);
    setAuthUser(user);
    setActivePage(postAuthPage || "murder");
  };

  const handleUserUpdated = useCallback(
    (updatedUser, nextToken = null) => {
      const resolvedToken = nextToken || authToken;
      if (nextToken) {
        setAuthToken(nextToken);
      }
      if (updatedUser) {
        setAuthUser(updatedUser);
      }
      if (resolvedToken && updatedUser) {
        saveStoredAuth(resolvedToken, updatedUser);
      }
    },
    [authToken]
  );

  const openProfileDashboard = () => {
    setMenuOpen(false);
    if (authUser && authToken) {
      if (authUser.role === "admin") {
        setActivePage("admin");
        return;
      }
      setActivePage("profile");
      return;
    }
    openAuthPage("login", "profile");
  };

  const openAdminLogin = () => {
    setMenuOpen(false);
    setActivePage("admin-login");
  };

  const openAdminDashboard = () => {
    setMenuOpen(false);
    if (authUser && authToken && authUser.role === "admin") {
      setActivePage("admin");
      return;
    }
    setActivePage("admin-login");
  };

  const handleAdminLoginSuccess = ({ user, token }) => {
    saveStoredAuth(token, user);
    setAuthToken(token);
    setAuthUser(user);
    setActivePage("admin");
  };

  const handleLogout = useCallback(async () => {
    const tokenToInvalidate = authToken;
    clearStoredAuth();
    setAuthToken("");
    setAuthUser(null);
    setMenuOpen(false);
    setActivePage("home");

    if (tokenToInvalidate) {
      try {
        await axios.post(
          `${API_BASE}/auth/logout`,
          {},
          {
            headers: { Authorization: `Bearer ${tokenToInvalidate}` },
            withCredentials: true,
          }
        );
      } catch {
        // Client session already cleared
      }
    }
  }, [authToken]);

  const handleSessionExpired = useCallback(() => {
    clearStoredAuth();
    setAuthToken("");
    setAuthUser(null);
    setPostAuthPage("profile");
    setActivePage("auth");
  }, []);

  const firAssessment = useMemo(
    () =>
      catalogAssessments.find(
        (a) => a.slug === "fir-pre-quiz" || a.isBuiltInFirQuiz
      ) || null,
    [catalogAssessments]
  );

  const socAssessment = useMemo(
    () =>
      catalogAssessments.find(
        (a) => a.slug === "murder-soc-case-1" || a.isBuiltInCase1
      ) || null,
    [catalogAssessments]
  );

  const firQuizQuestionCount = firAssessment?.questions?.length || 4;

  // TRAINING TOPICS

  const trainingTopics = useMemo(() => {
    const base = {
      "murder-fir": { title: "FIR", videoUrl: "/videos/investigation.mp4" },
      "murder-soc": {
        title: "Scene of Crime (SOC)",
        videoUrl: "/videos/investigation.mp4",
      },
      "murder-police-station": {
        title: "Police Station",
        videoUrl: "/videos/investigation.mp4",
      },
      "murder-investigation": {
        title: "Investigation",
        videoUrl: "/videos/investigation.mp4",
      },
      "murder-evidence": {
        title: "Search & Seizure",
        videoUrl: "/videos/investigation.mp4",
      },
      "murder-search-seizure": {
        title: "Search & Seizure",
        videoUrl: "/videos/investigation.mp4",
      },
      "murder-witness-examination": {
        title: "Witness Examination",
        videoUrl: "/videos/investigation.mp4",
      },
      "murder-witness": {
        title: "Witness Statements",
        videoUrl: "/videos/investigation.mp4",
      },
      "murder-witness-statements": {
        title: "Witness Statements",
        videoUrl: "/videos/investigation.mp4",
      },
      "murder-forensic": {
        title: "Forensic Reports",
        videoUrl: "/videos/investigation.mp4",
      },
      "murder-forensic-reports": {
        title: "Forensic Reports",
        videoUrl: "/videos/investigation.mp4",
      },
      "murder-case-study": {
        title: "Case Study",
        videoUrl: "/videos/investigation.mp4",
      },
    };

    const slugAliases = {
      "murder-search-seizure": ["murder-evidence"],
      "murder-evidence": ["murder-search-seizure"],
      "murder-witness-statements": ["murder-witness"],
      "murder-witness": ["murder-witness-statements"],
      "murder-forensic-reports": ["murder-forensic"],
      "murder-forensic": ["murder-forensic-reports"],
    };

    for (const vid of catalogVideos) {
      if (vid?.moduleSlug) {
        const entry = {
          title: vid.title || base[vid.moduleSlug]?.title || vid.moduleSlug,
          videoUrl: vid.videoUrl || "/videos/investigation.mp4",
        };
        base[vid.moduleSlug] = entry;
        for (const alias of slugAliases[vid.moduleSlug] || []) {
          base[alias] = {
            title: vid.title || base[alias]?.title || alias,
            videoUrl: entry.videoUrl,
          };
        }
      }
    }
    return base;
  }, [catalogVideos]);

  // NAVIGATION ITEMS

  const navItems = [
    { name: "Home", icon: Home, link: "/" },
    { name: "About Academy", icon: ShieldCheck, link: "#about" },
    { name: "Investigation", icon: BookOpen, link: "#investigation" },
    { name: "FIR Module", icon: FileText, link: "#services" },
  ];

  // ALL 17 CASE STUDIES

  const caseStudies = [
    {
      title: "Murder",
      icon: FilePlus,
      color: "card-blue",
      slug: "murder",
    },
    {
      title: "Firing of Weapons",
      icon: FileSearch,
      color: "card-gold",
      slug: "firing-weapons",
    },
    {
      title: "Hanging and Suspicious Deaths",
      icon: ClipboardCheck,
      color: "card-purple",
      slug: "suspicious-deaths",
    },
    {
      title: "Murder Involving Sexual Offences",
      icon: FilePlus,
      color: "card-green",
      slug: "murder-sexual-offences",
    },
    {
      title: "Robbery",
      icon: FileSearch,
      color: "card-blue",
      slug: "robbery",
    },
    {
      title: "Dacoity",
      icon: BriefcaseBusiness,
      color: "card-gold",
      slug: "dacoity",
    },
    {
      title: "Theft",
      icon: ClipboardCheck,
      color: "card-purple",
      slug: "theft",
    },
    {
      title: "Kidnapping",
      icon: FilePlus,
      color: "card-green",
      slug: "kidnapping",
    },
    {
      title: "Rape and Other Sexual Offences",
      icon: FileSearch,
      color: "card-blue",
      slug: "rape-sexual-offences",
    },
    {
      title: "NDPS Cases",
      icon: ClipboardCheck,
      color: "card-gold",
      slug: "ndps",
    },
    {
      title: "Cheating and Fraud",
      icon: BriefcaseBusiness,
      color: "card-purple",
      slug: "cheating-fraud",
    },
    {
      title: "Criminal Misappropriation of Property",
      icon: FilePlus,
      color: "card-green",
      slug: "misappropriation",
    },
    {
      title: "POCSO",
      icon: FileSearch,
      color: "card-blue",
      slug: "pocso",
    },
    {
      title: "Human Trafficking",
      icon: ClipboardCheck,
      color: "card-gold",
      slug: "human-trafficking",
    },
    {
      title: "Crimes Against Women and Children",
      icon: BriefcaseBusiness,
      color: "card-purple",
      slug: "crimes-women-children",
    },
    {
      title: "Matrimonial Offences",
      icon: FilePlus,
      color: "card-green",
      slug: "matrimonial-offences",
    },
    {
      title: "Dowry Death",
      icon: FileSearch,
      color: "card-blue",
      slug: "dowry-death",
    },
  ];

  // BACK TO HOME

  const goHome = () => {
    setActivePage("home");
    setMenuOpen(false);
  };

  // OPEN MURDER OPTION OR TRAINING VIDEO

  const openTraining = (slug) => {
    setMenuOpen(false);

    // SOC card opens the 9-stage, 16-question SOC Module – Case 1 assessment directly
    if (slug === "murder-soc") {
      loadTrainingCatalog();
      setPreviousPage("murder");
      setQuizResult(null);
      savedQuizAttemptRef.current = false;
      setActivePage("quiz");
      return;
    }

    // FIR ("murder-fir") & other modules open their Training Video first
    loadTrainingCatalog();
    setPreviousPage(slug);
    setQuizResult(null);
    savedQuizAttemptRef.current = false;
    setActivePage(slug);
  };

  const openTrainingVideoDirect = (slug) => {
    loadTrainingCatalog();
    setPreviousPage(slug);
    setQuizResult(null);
    savedQuizAttemptRef.current = false;
    setActivePage(slug);
    setMenuOpen(false);
  };

  // OPEN QUIZ

  const openQuiz = () => {
    loadTrainingCatalog();
    setPreviousPage(activePage);
    setQuizResult(null);
    savedQuizAttemptRef.current = false;
    setActivePage("quiz");
  };

  const openFIRQuiz = () => {
    loadTrainingCatalog();
    setPreviousPage(activePage);
    setQuizResult(null);
    savedQuizAttemptRef.current = false;
    setActivePage("fir-quiz");
  };

  const openQuizFromDashboard = () => {
    loadTrainingCatalog();
    setPreviousPage(activePage === "admin" ? "admin" : "murder-soc");
    setQuizResult(null);
    savedQuizAttemptRef.current = false;
    setActivePage("quiz");
  };

  const openFIRQuizFromDashboard = () => {
    loadTrainingCatalog();
    setPreviousPage(activePage === "admin" ? "admin" : "murder-fir");
    setQuizResult(null);
    savedQuizAttemptRef.current = false;
    setActivePage("fir-quiz");
  };

  const handleQuizComplete = (result) => {
    setQuizResult(result);
    if (!authToken || savedQuizAttemptRef.current || !result) {
      return;
    }

    savedQuizAttemptRef.current = true;
    const activeTopic = trainingTopics[previousPage];
    const assessmentName =
      result.assessmentName ||
      (activeTopic
        ? `${activeTopic.title} Assessment`
        : "SOC Module – Case 1 (Murder Investigation)");

    axios
      .post(
        `${API_BASE}/results`,
        {
          moduleSlug: result.moduleSlug || previousPage || "murder",
          assessmentName,
          obtainedMarks: result.correct ?? 0,
          totalMarks: result.total ?? 16,
          percentage: result.percentage ?? 0,
          passed: Boolean(result.passed),
          stagesPassed: result.stagesPassed ?? 0,
          totalStages: result.totalStages ?? 0,
          timeTakenSeconds: result.timeTakenSeconds ?? 0,
        },
        {
          headers: { Authorization: `Bearer ${authToken}` },
          withCredentials: true,
        }
      )
      .catch(() => {
        // Allow retry if network call failed
        savedQuizAttemptRef.current = false;
      });
  };

  const handleProceedToRegisterFIR = (result) => {
    if (result) {
      setQuizResult(result);
    }
    setViewFirOrigin("murder");
    setPreviousPage("murder-fir");
    setActivePage("fir-form");
    setMenuOpen(false);
    window.scrollTo(0, 0);
  };

  const handleRetakeFIRQuiz = () => {
    savedQuizAttemptRef.current = false;
    setQuizResult(null);
  };

  const handleFirSubmitted = (newRecord) => {
    if (!authToken || !newRecord) return;
    axios
      .post(
        `${API_BASE}/users/firs`,
        {
          firNumber: newRecord.firNumber || newRecord.id,
          policeStation: newRecord.policeStation || "",
          district: newRecord.district || "",
          complainantName: newRecord.complainantName || "",
          incidentType: newRecord.incidentType || "Criminal Investigation",
          quizScore: newRecord.quizScore || "Verified",
          status: newRecord.status || "Registered",
          registeredAt: newRecord.registeredAt,
        },
        {
          headers: { Authorization: `Bearer ${authToken}` },
          withCredentials: true,
        }
      )
      .catch(() => {
        // LocalStorage already holds fallback copy
      });
  };

  // BACK FROM QUIZ TO PREVIOUS MODULE

  const backToTraining = () => {
    if (previousPage === "murder-soc") {
      setActivePage("murder");
      return;
    }
    setActivePage(previousPage || "murder");
  };

  // OPEN FIR REGISTRATION FORM
  const openFIRForm = (resultData) => {
    if (resultData) {
      setQuizResult(resultData);
    }
    if (activePage === "murder-fir") {
      setViewFirOrigin("murder");
    }
    setPreviousPage(activePage);
    setActivePage("fir-form");
    setMenuOpen(false);
  };

  // OPEN VIEW FIR REPOSITORY
  const openViewFIR = (firNumber = null, explicitOrigin = null) => {
    const resolvedOrigin =
      explicitOrigin ||
      (activePage === "fir-form" || activePage === "view-fir"
        ? viewFirOrigin
        : activePage);
    setViewFirOrigin(resolvedOrigin || "home");
    setSelectedFIRNo(firNumber);
    setPreviousPage(activePage);
    setActivePage("view-fir");
    setMenuOpen(false);
  };

  return (
    <div className={`website ${dark ? "dark-mode" : ""}`}>

      {/* FIR REGISTRATION FORM PAGE */}

      {activePage === "fir-form" && (
        <FIRForm
          onBack={() => setActivePage(previousPage || "view-fir")}
          onViewFIRs={(firNum) => openViewFIR(firNum, viewFirOrigin)}
          quizResult={quizResult}
          onSubmitSuccess={handleFirSubmitted}
        />
      )}

      {/* VIEW FIR REPOSITORY PAGE */}

      {activePage === "view-fir" && (
        <ViewFIR
          onBack={() => setActivePage(viewFirOrigin || "home")}
          onRegisterNew={() => openFIRForm(null)}
          initialSelectedFIRNo={selectedFIRNo}
        />
      )}

      {/* AUTHENTICATION PAGE */}

      {activePage === "auth" && (
        <AuthPage
          initialMode={authInitialMode}
          redirectLabel={
            postAuthPage === "profile"
              ? "Officer Profile & Dashboard"
              : postAuthPage === "murder"
                ? "Murder Investigation Module"
                : "Officer Training Portal"
          }
          onSuccess={handleAuthSuccess}
          onBack={goHome}
          onOpenAdminLogin={openAdminLogin}
          dark={dark}
          onToggleDark={() => setDark((prev) => !prev)}
        />
      )}

      {/* SEPARATE ADMIN LOGIN PAGE */}

      {activePage === "admin-login" && (
        <AdminLoginPage
          onSuccess={handleAdminLoginSuccess}
          onBack={goHome}
          onSwitchToOfficerAuth={() => openAuthPage("login", "murder")}
          dark={dark}
          onToggleDark={() => setDark((prev) => !prev)}
        />
      )}

      {/* ADMIN COMMAND DASHBOARD */}

      {activePage === "admin" &&
        (authUser && authToken && authUser.role === "admin" ? (
          <AdminDashboard
            adminUser={authUser}
            token={authToken}
            dark={dark}
            onToggleDark={() => setDark((prev) => !prev)}
            onBackHome={goHome}
            onOpenMurder={openMurderModule}
            onOpenTrainingVideo={(slug) => openTrainingVideoDirect(slug)}
            onOpenQuiz={openQuizFromDashboard}
            onOpenFIRQuiz={openFIRQuizFromDashboard}
            onOpenFIRs={() => openViewFIR()}
            onCatalogUpdated={loadTrainingCatalog}
            onLogout={handleLogout}
            onUnauthorized={() => {
              clearStoredAuth();
              setAuthToken("");
              setAuthUser(null);
              setActivePage("admin-login");
            }}
          />
        ) : (
          <AdminLoginPage
            onSuccess={handleAdminLoginSuccess}
            onBack={goHome}
            onSwitchToOfficerAuth={() => openAuthPage("login", "murder")}
            dark={dark}
            onToggleDark={() => setDark((prev) => !prev)}
          />
        ))}

      {/* OFFICER PROFILE & USER DASHBOARD */}

      {activePage === "profile" &&
        (authUser && authToken ? (
          <ProfileDashboard
            user={authUser}
            token={authToken}
            dark={dark}
            onToggleDark={() => setDark((prev) => !prev)}
            onBackHome={goHome}
            onOpenMurder={openMurderModule}
            onOpenQuiz={openQuizFromDashboard}
            onOpenFIRs={() => openViewFIR()}
            onUserUpdated={handleUserUpdated}
            onLogout={handleLogout}
            onUnauthorized={handleSessionExpired}
          />
        ) : (
          <AuthPage
            initialMode="login"
            redirectLabel="Officer Profile & Dashboard"
            onSuccess={handleAuthSuccess}
            onBack={goHome}
            onOpenAdminLogin={openAdminLogin}
            dark={dark}
            onToggleDark={() => setDark((prev) => !prev)}
          />
        ))}

      {/* MURDER PAGE */}

      {activePage === "murder" &&
        (authUser && authToken ? (
          <MurderPage
            onBack={goHome}
            setActivePage={openTraining}
            onNavigateToFIR={() => openViewFIR()}
            authUser={authUser}
            authToken={authToken}
            onOpenProfile={openProfileDashboard}
            onOpenAuth={() => openAuthPage("login", "murder")}
            onOpenAdminLogin={openAdminLogin}
            onOpenAdminDashboard={openAdminDashboard}
            onLogout={handleLogout}
          />
        ) : (
          <AuthPage
            initialMode={authInitialMode}
            redirectLabel="Murder Investigation Module"
            onSuccess={handleAuthSuccess}
            onBack={goHome}
            onOpenAdminLogin={openAdminLogin}
            dark={dark}
            onToggleDark={() => setDark((prev) => !prev)}
          />
        ))}

      {/* TRAINING VIDEO PAGE */}

      {trainingTopics[activePage] && (
        <TrainingVideo
          topic={trainingTopics[activePage].title}
          videoUrl={trainingTopics[activePage].videoUrl}
          onBack={() =>
            setActivePage(authUser?.role === "admin" ? "admin" : "murder")
          }
          onNext={
            activePage === "murder-fir"
              ? openFIRQuiz
              : activePage === "murder-soc"
                ? openQuiz
                : null
          }
          nextTitle={
            activePage === "murder-fir"
              ? "Next Step: FIR Pre-Registration Quiz"
              : undefined
          }
          nextLockedText={
            activePage === "murder-fir"
              ? "Complete at least 80% of this FIR training video to unlock the FIR Pre-Registration Quiz."
              : undefined
          }
          nextUnlockedText={
            activePage === "murder-fir"
              ? `Great job! You have completed the 80% learning threshold. Complete the ${firQuizQuestionCount}-question FIR quiz to open Register FIR.`
              : undefined
          }
          nextUnlockedButtonLabel={
            activePage === "murder-fir" ? "Start FIR Quiz" : undefined
          }
          nextLockedButtonLabel={
            activePage === "murder-fir" ? "Quiz Locked" : undefined
          }
          statusUnlockedLabel={
            activePage === "murder-fir" ? "Quiz Unlocked" : undefined
          }
          unlockTargetLabel={
            activePage === "murder-fir" ? "FIR Quiz" : undefined
          }
          onNavigateToFIR={() => openViewFIR()}
          authUser={authUser}
          authToken={authToken}
          onOpenProfile={openProfileDashboard}
          onOpenAuth={() => openAuthPage("login", activePage)}
          onOpenAdminLogin={openAdminLogin}
          onOpenAdminDashboard={openAdminDashboard}
          onLogout={handleLogout}
        />
      )}

      {/* QUIZ PAGE (SOC MODULE) */}

      {activePage === "quiz" && (
        <Quiz
          onBack={backToTraining}
          onComplete={handleQuizComplete}
          onWatchTrainingVideo={() => openTrainingVideoDirect("murder-soc")}
          assessmentData={socAssessment}
        />
      )}

      {/* PRE-FIR QUIZ PAGE (AFTER FIR TRAINING VIDEO, BEFORE REGISTER FIR) */}

      {activePage === "fir-quiz" && (
        <FIRQuiz
          onBack={backToTraining}
          onComplete={handleQuizComplete}
          onProceedToFIR={handleProceedToRegisterFIR}
          onRetake={handleRetakeFIRQuiz}
          assessmentData={firAssessment}
        />
      )}

      {/* HOME PAGE */}

      {activePage === "home" && (
        <>

          {/* HEADER */}

          <header className="top-header">

            <div className="brand-section">

              <div className="government-logo">
                <img src="/emblem.svg" alt="Government Emblem" />
              </div>

              <div className="academy-logo">
                <img src="/svpnpaLogo.svg" alt="SVPNPA Logo" />
              </div>

              <div className="academy-title">
                <span>गृह मंत्रालय</span>
                <h2>सरदार वल्लभभाई पटेल</h2>
                <h2>राष्ट्रीय पुलिस अकादमी</h2>
                <p>
                  Sardar Vallabhbhai Patel National Police Academy
                </p>
              </div>

            </div>

            {/* HEADER TOOLS */}

            <div className="header-tools">

              <form
                className="search-box"
                onSubmit={(e) => {
                  e.preventDefault();

                  if (search.trim()) {
                    window.location.hash =
                      `search=${encodeURIComponent(search)}`;
                  }
                }}
              >

                <input
                  type="search"
                  placeholder="Search..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                <button type="submit" aria-label="Search">
                  <Search size={19} />
                </button>

              </form>

              <button
                type="button"
                className="tool-btn"
                onClick={() => setDark(!dark)}
                title="Toggle Theme"
              >
                <SunMoon size={18} />
              </button>

              <select
                className="language-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option value="English">English</option>
                <option value="Hindi">हिन्दी</option>
              </select>

            </div>

            {/* MOBILE MENU BUTTON */}

            <button
              className="mobile-menu-btn"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle navigation"
            >
              {menuOpen ? <X size={25} /> : <Menu size={25} />}
            </button>

          </header>

          {/* NAVBAR */}

          <nav className={`main-nav ${menuOpen ? "nav-open" : ""}`}>

            <div className="nav-inner">

              <div className="nav-links">

                {navItems.map((item) => {
                  const Icon = item.icon;

                  return (
                    <a
                      href={item.link}
                      key={item.name}
                      className="nav-link"
                      onClick={(e) => {
                        if (item.name === "Home") {
                          e.preventDefault();
                          goHome();
                        } else if (item.name === "FIR Module") {
                          e.preventDefault();
                          openViewFIR();
                        }

                        setMenuOpen(false);
                      }}
                    >
                      <Icon size={17} />
                      <span>{item.name}</span>
                    </a>
                  );
                })}

              </div>

              <NavbarAccountAction
                user={authUser}
                token={authToken}
                onOpenAuth={() => openAuthPage("login", "murder")}
                onOpenProfile={openProfileDashboard}
                onOpenAdminLogin={openAdminLogin}
                onOpenAdminDashboard={openAdminDashboard}
                onLogout={handleLogout}
              />

            </div>

          </nav>

          {/* HOME BANNER */}

          <main className="home-content">

            <div className="welcome-section">

              <h1>
              Immersive Learning Experience Through
                <br />
                are Journey
              </h1>

            </div>

          </main>

          {/* CASE STUDIES SECTION */}

          <section className="fir-services" id="services">

            <div className="services-heading">

              <span>POLICE DIGITAL SERVICES</span>

              <h2>Cases Journey</h2>

              <p>
                Explore different criminal case studies and police
                investigation training modules.
              </p>

            </div>

            <div className="services-grid">

              {caseStudies.map((service) => {

                const Icon = service.icon;

                return (
                  <div
                    className={`service-card ${service.color}`}
                    key={service.slug}
                    onClick={() => {
                      if (service.slug === "murder") {
                        openMurderModule();
                      }
                    }}
                    style={
                      service.slug === "murder" ? { cursor: "pointer" } : undefined
                    }
                  >

                    <div className="service-icon">
                      <Icon size={42} strokeWidth={1.7} />
                    </div>

                    <h3>{service.title}</h3>

                    <p>
                      Explore {service.title} case study and
                      related police investigation training.
                    </p>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (service.slug === "murder") {
                          openMurderModule();
                        }
                      }}
                      style={serviceButtonStyle}
                    >
                      Explore Case Study →
                    </button>

                  </div>
                );

              })}

            </div>

          </section>

        </>
      )}

    </div>
  );
}

const serviceButtonStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "8px",
  padding: "10px 20px",
  borderRadius: "8px",
  fontSize: "13.5px",
  fontWeight: "600",
  background: "#f1f5f9",
  color: "#0c1e38",
  border: "1px solid #e2e8f0",
  cursor: "pointer",
  width: "100%",
  transition: "all 0.2s ease",
};

export default App;

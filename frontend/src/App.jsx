
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";

import AuthPage from "./components/AuthPage";
import AdminLoginPage from "./components/AdminLoginPage";
import AdminDashboard from "./components/AdminDashboard";
import ProfileDashboard from "./components/ProfileDashboard";
import NavbarAccountAction from "./components/NavbarAccountAction";
import MurderCasesPage from "./components/MurderCasesPage";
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
const LEGACY_AUTH_USER_KEY = "svpnpa_auth_user";

function readStoredToken() {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

function saveStoredToken(token) {
  try {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
    localStorage.removeItem(LEGACY_AUTH_USER_KEY);
  } catch {
    // Ignore storage quota issues cleanly
  }
}

function clearStoredAuth() {
  try {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(LEGACY_AUTH_USER_KEY);
  } catch {
    // Ignore storage errors cleanly
  }
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [language, setLanguage] = useState("English");
  const [search, setSearch] = useState("");
  const defaultAdminNav = useMemo(
    () => ({
      tab: "cases",
      caseSlug: null,
      murderCaseId: null,
      moduleSlug: null,
    }),
    []
  );
  const [activePage, setActivePage] = useState("home");
  const [adminNav, setAdminNav] = useState(defaultAdminNav);
  const [trainingBackTarget, setTrainingBackTarget] = useState("murder");
  const activePageRef = useRef(activePage);
  const adminNavRef = useRef(adminNav);
  const adminPopSyncRef = useRef(null);
  const quizSubmittedRef = useRef(false);

  useEffect(() => {
    activePageRef.current = activePage;
    adminNavRef.current = adminNav;
  }, [activePage, adminNav]);

  // Store authentication state (user object is always verified from server)
  const [authToken, setAuthToken] = useState(() => readStoredToken());
  const [authUser, setAuthUser] = useState(null);
  const [authVerified, setAuthVerified] = useState(false);
  const [authVerifying, setAuthVerifying] = useState(() =>
    Boolean(readStoredToken())
  );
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

  const loadTrainingCatalog = useCallback(
    (tokenOverride = "") => {
      const effectiveToken = tokenOverride || authToken;
      if (!effectiveToken) return;

      const config = {
        headers: { Authorization: `Bearer ${effectiveToken}` },
        withCredentials: true,
      };

      axios
        .get(`${API_BASE}/training/videos`, config)
        .then((res) => {
          if (res.data?.success && Array.isArray(res.data.videos)) {
            setCatalogVideos(res.data.videos);
          }
        })
        .catch(() => {
          // Fallback to static training topics cleanly when offline
        });

      axios
        .get(`${API_BASE}/training/assessments`, config)
        .then((res) => {
          if (res.data?.success && Array.isArray(res.data.assessments)) {
            setCatalogAssessments(res.data.assessments);
          }
        })
        .catch(() => {
          // Fallback to static built-in assessments when offline
        });
    },
    [authToken]
  );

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
          setAuthVerified(true);
          loadTrainingCatalog(authToken);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        const status = err.response?.status;
        if (status === 401 || status === 403) {
          clearStoredAuth();
          setAuthToken("");
          setAuthUser(null);
          setAuthVerified(false);
          setCatalogVideos([]);
          setCatalogAssessments([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setAuthVerifying(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authToken, loadTrainingCatalog]);

  const isAuthenticated = Boolean(authVerified && authToken && authUser);
  const isAdminAuthenticated = Boolean(
    isAuthenticated && authUser?.role === "admin"
  );

  const commitPortalHistory = useCallback(
    (nextPage, nextAdminNav, { replace = false, scrollToTop = true } = {}) => {
      const targetAdminNav = nextAdminNav || adminNavRef.current;
      const samePage = nextPage === activePageRef.current;
      const prevNav = adminNavRef.current;
      const sameAdminNav =
        prevNav.tab === targetAdminNav.tab &&
        prevNav.caseSlug === targetAdminNav.caseSlug &&
        prevNav.murderCaseId === targetAdminNav.murderCaseId &&
        prevNav.moduleSlug === targetAdminNav.moduleSlug;

      activePageRef.current = nextPage;
      adminNavRef.current = targetAdminNav;
      setActivePage(nextPage);
      if (nextAdminNav) {
        setAdminNav(targetAdminNav);
      }

      if (!samePage || !sameAdminNav || replace) {
        const statePayload = {
          ...(window.history.state || {}),
          portalNav: {
            activePage: nextPage,
            adminNav: targetAdminNav,
          },
        };
        if (replace) {
          window.history.replaceState(statePayload, "");
        } else {
          window.history.pushState(statePayload, "");
        }
      }

      if (scrollToTop) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    []
  );

  const navigateTo = useCallback(
    (nextPage, options = {}) => {
      commitPortalHistory(nextPage, options.nextAdminNav, options);
    },
    [commitPortalHistory]
  );

  const updateAdminNav = useCallback(
    (nextAdminNav, options = {}) => {
      commitPortalHistory("admin", nextAdminNav, options);
    },
    [commitPortalHistory]
  );

  useEffect(() => {
    if (!window.history.state?.portalNav) {
      window.history.replaceState(
        {
          ...(window.history.state || {}),
          portalNav: {
            activePage: activePageRef.current,
            adminNav: adminNavRef.current,
          },
        },
        ""
      );
    }

    const handlePopState = (event) => {
      if (activePageRef.current === "quiz" && !quizSubmittedRef.current) {
        return;
      }
      const navState = event.state?.portalNav;
      if (!navState || !navState.activePage) {
        return;
      }
      const restoredAdminNav = navState.adminNav || defaultAdminNav;
      activePageRef.current = navState.activePage;
      adminNavRef.current = restoredAdminNav;
      setActivePage(navState.activePage);
      setAdminNav(restoredAdminNav);
      setMenuOpen(false);
      if (navState.activePage === "admin" && adminPopSyncRef.current) {
        adminPopSyncRef.current(restoredAdminNav);
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [defaultAdminNav]);

  const openAuthPage = (mode = "login", redirectTarget = "murder") => {
    setAuthInitialMode(mode);
    setPostAuthPage(redirectTarget);
    setMenuOpen(false);
    navigateTo("auth");
  };

  const openMurderModule = () => {
    if (isAuthenticated) {
      navigateTo("murder-cases");
      return;
    }
    openAuthPage("login", "murder-cases");
  };

  const handleAuthSuccess = ({ user, token }) => {
    saveStoredToken(token);
    setAuthToken(token);
    setAuthUser(user);
    setAuthVerified(true);
    setAuthVerifying(false);
    loadTrainingCatalog(token);
    navigateTo(postAuthPage || "murder", { replace: true });
  };

  const handleUserUpdated = useCallback(
    (updatedUser, nextToken = null) => {
      const resolvedToken = nextToken || authToken;
      if (nextToken) {
        setAuthToken(nextToken);
        saveStoredToken(nextToken);
      }
      if (updatedUser) {
        setAuthUser(updatedUser);
      }
      if (resolvedToken && updatedUser) {
        setAuthVerified(true);
      }
    },
    [authToken]
  );

  const openProfileDashboard = () => {
    setMenuOpen(false);
    if (isAuthenticated) {
      if (authUser.role === "admin") {
        navigateTo("admin");
        return;
      }
      navigateTo("profile");
      return;
    }
    openAuthPage("login", "profile");
  };

  const openAdminLogin = () => {
    setMenuOpen(false);
    navigateTo("admin-login");
  };

  const openAdminDashboard = () => {
    setMenuOpen(false);
    if (isAdminAuthenticated) {
      navigateTo("admin");
      return;
    }
    navigateTo("admin-login");
  };

  const handleAdminLoginSuccess = ({ user, token }) => {
    saveStoredToken(token);
    setAuthToken(token);
    setAuthUser(user);
    setAuthVerified(true);
    setAuthVerifying(false);
    loadTrainingCatalog(token);
    navigateTo("admin", { replace: true, nextAdminNav: defaultAdminNav });
  };

  const handleLogout = useCallback(async () => {
    const tokenToInvalidate = authToken;
    clearStoredAuth();
    setAuthToken("");
    setAuthUser(null);
    setAuthVerified(false);
    setAuthVerifying(false);
    setCatalogVideos([]);
    setCatalogAssessments([]);
    setMenuOpen(false);
    navigateTo("home", { replace: true, nextAdminNav: defaultAdminNav });

    try {
      await axios.post(
        `${API_BASE}/auth/logout`,
        {},
        {
          ...(tokenToInvalidate
            ? { headers: { Authorization: `Bearer ${tokenToInvalidate}` } }
            : {}),
          withCredentials: true,
        }
      );
    } catch {
      // Client session already cleared
    }
  }, [authToken, defaultAdminNav, navigateTo]);

  const handleSessionExpired = useCallback(() => {
    clearStoredAuth();
    setAuthToken("");
    setAuthUser(null);
    setAuthVerified(false);
    setAuthVerifying(false);
    setCatalogVideos([]);
    setCatalogAssessments([]);
    setPostAuthPage("profile");
    navigateTo("auth", { replace: true, nextAdminNav: defaultAdminNav });
  }, [defaultAdminNav, navigateTo]);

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
    navigateTo("home");
    setMenuOpen(false);
  };

  // OPEN MURDER OPTION OR TRAINING VIDEO

  const openTraining = (slug) => {
    setMenuOpen(false);
    if (!isAuthenticated) {
      openAuthPage("login", slug === "murder-soc" ? "quiz" : slug);
      return;
    }

    // SOC card opens the 9-stage, 16-question SOC Module – Case 1 assessment directly
    if (slug === "murder-soc") {
      loadTrainingCatalog();
      setPreviousPage("murder");
      setQuizResult(null);
      quizSubmittedRef.current = false;
      savedQuizAttemptRef.current = false;
      navigateTo("quiz");
      return;
    }

    // FIR ("murder-fir") & other modules open their Training Video first
    loadTrainingCatalog();
    setTrainingBackTarget("murder");
    setPreviousPage(slug);
    setQuizResult(null);
    quizSubmittedRef.current = false;
    savedQuizAttemptRef.current = false;
    navigateTo(slug);
  };

  const openTrainingVideoDirect = (slug) => {
    if (!isAuthenticated) {
      openAuthPage("login", slug);
      return;
    }
    loadTrainingCatalog();
    setTrainingBackTarget(
      activePage === "admin"
        ? "admin"
        : activePage === "quiz"
          ? "quiz"
          : "murder"
    );
    setPreviousPage(slug);
    setQuizResult(null);
    quizSubmittedRef.current = false;
    savedQuizAttemptRef.current = false;
    navigateTo(slug);
    setMenuOpen(false);
  };

  // OPEN QUIZ

  const openQuiz = () => {
    if (!isAuthenticated) {
      openAuthPage("login", "quiz");
      return;
    }
    loadTrainingCatalog();
    setPreviousPage(activePage);
    setQuizResult(null);
    quizSubmittedRef.current = false;
    savedQuizAttemptRef.current = false;
    navigateTo("quiz");
  };

  const openFIRQuiz = () => {
    if (!isAuthenticated) {
      openAuthPage("login", "fir-quiz");
      return;
    }
    loadTrainingCatalog();
    setPreviousPage(activePage);
    setQuizResult(null);
    quizSubmittedRef.current = false;
    savedQuizAttemptRef.current = false;
    navigateTo("fir-quiz");
  };

  const openQuizFromDashboard = () => {
    if (!isAuthenticated) {
      openAuthPage("login", "quiz");
      return;
    }
    loadTrainingCatalog();
    setPreviousPage(activePage === "admin" ? "admin" : "murder-soc");
    setQuizResult(null);
    quizSubmittedRef.current = false;
    savedQuizAttemptRef.current = false;
    navigateTo("quiz");
  };

  const openFIRQuizFromDashboard = () => {
    if (!isAuthenticated) {
      openAuthPage("login", "fir-quiz");
      return;
    }
    loadTrainingCatalog();
    setPreviousPage(activePage === "admin" ? "admin" : "murder-fir");
    setQuizResult(null);
    quizSubmittedRef.current = false;
    savedQuizAttemptRef.current = false;
    navigateTo("fir-quiz");
  };

  const handleQuizComplete = (result) => {
    if (result) {
      quizSubmittedRef.current = true;
    }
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
    navigateTo("fir-form");
    setMenuOpen(false);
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
      navigateTo("murder");
      return;
    }
    navigateTo(previousPage || "murder");
  };

  // OPEN FIR REGISTRATION FORM
  const openFIRForm = (resultData) => {
    if (!isAuthenticated) {
      openAuthPage("login", "fir-form");
      return;
    }
    if (resultData) {
      setQuizResult(resultData);
    }
    if (activePage === "murder-fir") {
      setViewFirOrigin("murder");
    }
    setPreviousPage(activePage);
    navigateTo("fir-form");
    setMenuOpen(false);
  };

  // OPEN VIEW FIR REPOSITORY
  const openViewFIR = (firNumber = null, explicitOrigin = null) => {
    if (!isAuthenticated) {
      openAuthPage("login", "view-fir");
      return;
    }
    const resolvedOrigin =
      explicitOrigin ||
      (activePage === "fir-form" || activePage === "view-fir"
        ? viewFirOrigin
        : activePage);
    setViewFirOrigin(resolvedOrigin || "home");
    setSelectedFIRNo(firNumber);
    setPreviousPage(activePage);
    navigateTo("view-fir");
    setMenuOpen(false);
  };

  return (
    <div className={`website ${dark ? "dark-mode" : ""}`}>
      {authVerifying && activePage !== "home" && activePage !== "auth" && activePage !== "admin-login" && (
        <div
          style={{
            padding: "10px 16px",
            background: "#0c1e38",
            color: "#ffffff",
            textAlign: "center",
            fontSize: "13px",
            fontWeight: 600,
          }}
        >
          Verifying secure session...
        </div>
      )}

      {/* FIR REGISTRATION FORM PAGE */}

      {activePage === "fir-form" &&
        (isAuthenticated ? (
          <FIRForm
            onBack={() => navigateTo(previousPage || "view-fir")}
            onViewFIRs={(firNum) => openViewFIR(firNum, viewFirOrigin)}
            quizResult={quizResult}
            onSubmitSuccess={handleFirSubmitted}
          />
        ) : (
          <AuthPage
            initialMode="login"
            redirectLabel="FIR Registration Form"
            onSuccess={handleAuthSuccess}
            onBack={goHome}
            onOpenAdminLogin={openAdminLogin}
            dark={dark}
            onToggleDark={() => setDark((prev) => !prev)}
          />
        ))}

      {/* VIEW FIR REPOSITORY PAGE */}

      {activePage === "view-fir" &&
        (isAuthenticated ? (
          <ViewFIR
            onBack={() => navigateTo(viewFirOrigin || "home")}
            onRegisterNew={() => openFIRForm(null)}
            initialSelectedFIRNo={selectedFIRNo}
          />
        ) : (
          <AuthPage
            initialMode="login"
            redirectLabel="FIR Repository"
            onSuccess={handleAuthSuccess}
            onBack={goHome}
            onOpenAdminLogin={openAdminLogin}
            dark={dark}
            onToggleDark={() => setDark((prev) => !prev)}
          />
        ))}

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
        (isAdminAuthenticated ? (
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
              setAuthVerified(false);
              navigateTo("admin-login", {
                replace: true,
                nextAdminNav: defaultAdminNav,
              });
            }}
            adminNav={adminNav}
            onUpdateAdminNav={updateAdminNav}
            adminPopSyncRef={adminPopSyncRef}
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
        (isAuthenticated ? (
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

      {/* MURDER CASE SELECTION PAGE */}

      {activePage === "murder-cases" &&
        (isAuthenticated ? (
          <MurderCasesPage
            onBack={goHome}
            onSelectMurder1={() => navigateTo("murder")}
            onNavigateToFIR={() => openViewFIR()}
            authUser={authUser}
            authToken={authToken}
            dark={dark}
            onToggleDark={() => setDark((prev) => !prev)}
            onOpenProfile={openProfileDashboard}
            onOpenAuth={() => openAuthPage("login", "murder-cases")}
            onOpenAdminLogin={openAdminLogin}
            onOpenAdminDashboard={openAdminDashboard}
            onLogout={handleLogout}
          />
        ) : (
          <AuthPage
            initialMode={authInitialMode}
            redirectLabel="Murder Case Studies"
            onSuccess={handleAuthSuccess}
            onBack={goHome}
            onOpenAdminLogin={openAdminLogin}
            dark={dark}
            onToggleDark={() => setDark((prev) => !prev)}
          />
        ))}

      {/* MURDER PAGE */}

      {activePage === "murder" &&
        (isAuthenticated ? (
          <MurderPage
            onBack={goHome}
            onBackToCases={() => navigateTo("murder-cases")}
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

      {trainingTopics[activePage] &&
        (isAuthenticated ? (
          <TrainingVideo
            topic={trainingTopics[activePage].title}
            videoUrl={trainingTopics[activePage].videoUrl}
            onBack={() => navigateTo(trainingBackTarget)}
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
        ) : (
          <AuthPage
            initialMode="login"
            redirectLabel={`${trainingTopics[activePage].title} Training Video`}
            onSuccess={handleAuthSuccess}
            onBack={goHome}
            onOpenAdminLogin={openAdminLogin}
            dark={dark}
            onToggleDark={() => setDark((prev) => !prev)}
          />
        ))}

      {/* QUIZ PAGE (SOC MODULE) */}

      {activePage === "quiz" &&
        (isAuthenticated ? (
          <Quiz
            onBack={backToTraining}
            onComplete={handleQuizComplete}
            onWatchTrainingVideo={() => openTrainingVideoDirect("murder-soc")}
            assessmentData={socAssessment}
          />
        ) : (
          <AuthPage
            initialMode="login"
            redirectLabel="SOC Module – Case 1 Assessment"
            onSuccess={handleAuthSuccess}
            onBack={goHome}
            onOpenAdminLogin={openAdminLogin}
            dark={dark}
            onToggleDark={() => setDark((prev) => !prev)}
          />
        ))}

      {/* PRE-FIR QUIZ PAGE (AFTER FIR TRAINING VIDEO, BEFORE REGISTER FIR) */}

      {activePage === "fir-quiz" &&
        (isAuthenticated ? (
          <FIRQuiz
            onBack={backToTraining}
            onComplete={handleQuizComplete}
            onProceedToFIR={handleProceedToRegisterFIR}
            onRetake={handleRetakeFIRQuiz}
            assessmentData={firAssessment}
          />
        ) : (
          <AuthPage
            initialMode="login"
            redirectLabel="FIR Pre-Registration Quiz"
            onSuccess={handleAuthSuccess}
            onBack={goHome}
            onOpenAdminLogin={openAdminLogin}
            dark={dark}
            onToggleDark={() => setDark((prev) => !prev)}
          />
        ))}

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

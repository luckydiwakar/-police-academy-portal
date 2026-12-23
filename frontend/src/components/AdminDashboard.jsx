import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import {
  AlertCircle,
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Edit3,
  Eye,
  FilePlus,
  FileText,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  PlayCircle,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  SunMoon,
  Trash2,
  UserPlus,
  Users,
  Video,
  X,
  XCircle,
} from "lucide-react";
import { API_BASE, resolveMediaUrl } from "../config/api";
import AdminCaseWorkspace from "./admin/AdminCaseWorkspace";
import AdminQuizEditorModal from "./admin/AdminQuizEditorModal";
import VideoModuleEditor from "./admin/VideoModuleEditor";
import { MURDER_MODULES } from "./admin/caseCatalogMeta";
import {
  buildNewQuestionRow,
  mapAssessmentToEditorForm,
  serializeQuizFormForApi,
} from "./admin/quizEditorUtils";
import "./AdminDashboard.css";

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

function AdminDashboard({
  adminUser,
  token,
  dark = false,
  onToggleDark,
  onBackHome,
  onOpenMurder,
  onOpenTrainingVideo,
  onOpenQuiz,
  onOpenFIRQuiz,
  onOpenFIRs,
  onCatalogUpdated,
  onLogout,
  onUnauthorized,
  adminNav = null,
  onUpdateAdminNav,
  adminPopSyncRef,
}) {
  const [localAdminNav, setLocalAdminNav] = useState({
    tab: "cases",
    caseSlug: null,
    murderCaseId: null,
    moduleSlug: null,
  });
  const currentAdminNav = adminNav || localAdminNav;
  const activeTab = currentAdminNav.tab || "cases";
  const selectedCaseSlug = currentAdminNav.caseSlug || null;
  const selectedMurderCaseId = currentAdminNav.murderCaseId || null;
  const selectedModuleSlug = currentAdminNav.moduleSlug || null;

  const updateAdminNavState = useCallback(
    (updaterOrNext, options = {}) => {
      const next =
        typeof updaterOrNext === "function"
          ? updaterOrNext(currentAdminNav)
          : { ...currentAdminNav, ...updaterOrNext };
      if (onUpdateAdminNav) {
        onUpdateAdminNav(next, options);
      } else {
        setLocalAdminNav(next);
      }
      if (options.scrollToTop !== false) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [currentAdminNav, onUpdateAdminNav]
  );

  const setActiveTab = useCallback(
    (tabOrUpdater) => {
      updateAdminNavState((prev) => {
        const nextTab =
          typeof tabOrUpdater === "function"
            ? tabOrUpdater(prev.tab)
            : tabOrUpdater;
        if (nextTab === "cases" && prev.tab === "cases") {
          return {
            tab: "cases",
            caseSlug: null,
            murderCaseId: null,
            moduleSlug: null,
          };
        }
        return {
          ...prev,
          tab: nextTab,
        };
      });
    },
    [updateAdminNavState]
  );
  const [loading, setLoading] = useState(() => Boolean(token));
  const [refreshing, setRefreshing] = useState(false);
  const [banner, setBanner] = useState({ type: "", message: "" });

  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [videos, setVideos] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [results, setResults] = useState([]);
  const [firs, setFirs] = useState([]);

  // Inline Module Workspace state (FIR / SOC / Module Video)
  const [inlineQuizId, setInlineQuizId] = useState(null);
  const [inlineQuizExpandedMap, setInlineQuizExpandedMap] = useState({});
  const [inlineQuizSaving, setInlineQuizSaving] = useState(false);
  const [inlineQuizForm, setInlineQuizForm] = useState({
    slug: "",
    quizKind: "custom",
    isBuiltInFirQuiz: false,
    isBuiltInCase1: false,
    assessmentName: "",
    moduleCategory: "Murder Investigation",
    description: "",
    durationMinutes: 30,
    totalMarks: 10,
    passingPercentage: 60,
    status: "published",
    questions: [],
  });

  const [inlineVideoId, setInlineVideoId] = useState(null);
  const [inlineVideoForm, setInlineVideoForm] = useState({
    moduleSlug: "",
    title: "",
    caseStudy: "Murder Investigation",
    videoUrl: "/videos/investigation.mp4",
    durationLabel: "12 mins",
    description: "",
    isActive: true,
    order: 0,
  });

  // Filters
  const [userQuery, setUserQuery] = useState("");
  const [videoQuery, setVideoQuery] = useState("");
  const [quizQuery, setQuizQuery] = useState("");
  const [resultQuery, setResultQuery] = useState("");

  // Video Modal & Preview State
  const [previewVideo, setPreviewVideo] = useState(null);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [editingVideoId, setEditingVideoId] = useState(null);
  const [videoSourceMode, setVideoSourceMode] = useState("upload");
  const [videoFile, setVideoFile] = useState(null);
  const [videoLocalPreviewUrl, setVideoLocalPreviewUrl] = useState("");
  const [videoUploading, setVideoUploading] = useState(false);
  const [videoUploadProgress, setVideoUploadProgress] = useState(0);
  const [videoForm, setVideoForm] = useState({
    moduleSlug: "",
    title: "",
    caseStudy: "Murder Investigation",
    videoUrl: "/videos/investigation.mp4",
    durationLabel: "12 mins",
    description: "",
    isActive: true,
    order: 0,
  });

  // Assessment / Quiz Modal State
  const [quizModalOpen, setQuizModalOpen] = useState(false);
  const [editingQuizId, setEditingQuizId] = useState(null);
  const [quizExpandedMap, setQuizExpandedMap] = useState({});
  const [quizSaving, setQuizSaving] = useState(false);
  const [quizForm, setQuizForm] = useState({
    slug: "",
    quizKind: "custom",
    isBuiltInFirQuiz: false,
    isBuiltInCase1: false,
    assessmentName: "",
    moduleCategory: "Murder Investigation",
    description: "",
    durationMinutes: 30,
    totalMarks: 10,
    passingPercentage: 60,
    status: "published",
    questions: [],
  });

  // User Create / Edit / Inspect State
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState(null);
  const [userForm, setUserForm] = useState({
    username: "",
    fullName: "",
    designation: "",
    mobileNumber: "",
    email: "",
    gender: "Male",
    password: "",
    role: "user",
  });
  const [inspectedUser, setInspectedUser] = useState(null);

  const onUnauthorizedRef = useRef(onUnauthorized);
  const onCatalogUpdatedRef = useRef(onCatalogUpdated);

  const selectedModuleRef = useRef(selectedModuleSlug);

  useEffect(() => {
    onUnauthorizedRef.current = onUnauthorized;
    onCatalogUpdatedRef.current = onCatalogUpdated;
    selectedModuleRef.current = selectedModuleSlug;
  }, [onUnauthorized, onCatalogUpdated, selectedModuleSlug]);

  const authHeaders = useMemo(
    () => ({ headers: { Authorization: `Bearer ${token}` }, withCredentials: true }),
    [token]
  );

  const resetVideoFileSelection = useCallback(() => {
    setVideoLocalPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return "";
    });
    setVideoFile(null);
    setVideoUploadProgress(0);
    setVideoUploading(false);
  }, []);

  const syncInlineModuleForms = useCallback(
    (moduleSlug, videosList, assessmentsList) => {
      if (!moduleSlug) return;
      const modMeta = MURDER_MODULES.find((m) => m.moduleSlug === moduleSlug);

      const matchedVid = (videosList || []).find(
        (v) => v.moduleSlug === moduleSlug
      );
      setInlineVideoId(matchedVid?._id || null);
      setInlineVideoForm({
        moduleSlug,
        title: matchedVid?.title || modMeta?.title || moduleSlug,
        caseStudy: matchedVid?.caseStudy || "Murder Investigation",
        videoUrl: matchedVid?.videoUrl || "/videos/investigation.mp4",
        durationLabel: matchedVid?.durationLabel || "12 mins",
        description: matchedVid?.description || modMeta?.description || "",
        isActive: matchedVid ? matchedVid.isActive !== false : true,
        order: matchedVid?.order || 0,
      });

      const targetAssessmentSlug =
        modMeta?.assessmentSlug ||
        (moduleSlug === "murder-fir"
          ? "fir-pre-quiz"
          : moduleSlug === "murder-soc"
            ? "murder-soc-case-1"
            : null);

      const matchedAssessment = targetAssessmentSlug
        ? (assessmentsList || []).find(
            (a) =>
              a.slug === targetAssessmentSlug ||
              (targetAssessmentSlug === "fir-pre-quiz" && a.isBuiltInFirQuiz) ||
              (targetAssessmentSlug === "murder-soc-case-1" && a.isBuiltInCase1)
          )
        : null;

      if (matchedAssessment) {
        const mapped = mapAssessmentToEditorForm(matchedAssessment);
        setInlineQuizId(matchedAssessment._id);
        setInlineQuizForm(mapped);
        const expanded = {};
        if (mapped.questions.length <= 6) {
          mapped.questions.forEach((_, idx) => {
            expanded[idx] = true;
          });
        } else if (mapped.questions.length > 0) {
          expanded[0] = true;
        }
        setInlineQuizExpandedMap(expanded);
      } else {
        setInlineQuizId(null);
      }
    },
    []
  );

  const applyFetchedAdminBundle = useCallback(
    (bundle) => {
      setOverview(bundle.overview);
      setUsers(bundle.users || []);
      setVideos(bundle.videos || []);
      setAssessments(bundle.assessments || []);
      setResults(bundle.results || []);
      setFirs(bundle.firs || []);
      if (selectedModuleRef.current) {
        syncInlineModuleForms(
          selectedModuleRef.current,
          bundle.videos || [],
          bundle.assessments || []
        );
      }
      onCatalogUpdatedRef.current?.();
    },
    [syncInlineModuleForms]
  );

  const fetchAllAdminData = useCallback(async () => {
    const [ovRes, usrRes, vidRes, qzRes, resRes, firRes] = await Promise.all([
      axios.get(`${API_BASE}/admin/overview`, authHeaders),
      axios.get(`${API_BASE}/admin/users`, authHeaders),
      axios.get(`${API_BASE}/admin/videos`, authHeaders),
      axios.get(`${API_BASE}/admin/assessments`, authHeaders),
      axios.get(`${API_BASE}/admin/results`, authHeaders),
      axios.get(`${API_BASE}/admin/firs`, authHeaders),
    ]);
    return {
      overview: ovRes.data,
      users: usrRes.data.users || [],
      videos: vidRes.data.videos || [],
      assessments: qzRes.data.assessments || [],
      results: resRes.data.results || [],
      firs: firRes.data.firs || [],
    };
  }, [authHeaders]);

  useEffect(() => {
    if (!token) return undefined;
    let cancelled = false;

    fetchAllAdminData()
      .then((bundle) => {
        if (!cancelled) applyFetchedAdminBundle(bundle);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.response?.status === 401 || err.response?.status === 403) {
          onUnauthorizedRef.current?.();
          return;
        }
        setBanner({
          type: "error",
          message:
            err.response?.data?.message ||
            "Failed to load Admin Dashboard data.",
        });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token, fetchAllAdminData, applyFetchedAdminBundle]);

  const handleManualRefresh = () => {
    if (!token) return;
    setRefreshing(true);
    setBanner({ type: "", message: "" });
    fetchAllAdminData()
      .then((bundle) => applyFetchedAdminBundle(bundle))
      .catch((err) => {
        if (err.response?.status === 401 || err.response?.status === 403) {
          onUnauthorizedRef.current?.();
          return;
        }
        setBanner({
          type: "error",
          message: err.response?.data?.message || "Refresh failed.",
        });
      })
      .finally(() => setRefreshing(false));
  };

  // VIDEO CRUD HANDLERS
  const closeVideoModal = () => {
    if (videoUploading) return;
    resetVideoFileSelection();
    setVideoModalOpen(false);
  };

  const handleVideoFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVideoLocalPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
    setVideoFile(file);
    setVideoUploadProgress(0);
    setBanner({ type: "", message: "" });
  };

  const openCreateVideoModal = (defaultCaseStudy = "Murder Investigation") => {
    resetVideoFileSelection();
    setEditingVideoId(null);
    setVideoSourceMode("upload");
    setVideoForm({
      moduleSlug: "",
      title: "",
      caseStudy:
        typeof defaultCaseStudy === "string"
          ? defaultCaseStudy
          : "Murder Investigation",
      videoUrl: "/videos/investigation.mp4",
      durationLabel: "12 mins",
      description: "",
      isActive: true,
      order: videos.length + 1,
    });
    setVideoModalOpen(true);
  };

  const openEditVideoModal = (vid) => {
    resetVideoFileSelection();
    setEditingVideoId(vid._id);
    setVideoSourceMode("upload");
    setVideoForm({
      moduleSlug: vid.moduleSlug || "",
      title: vid.title || "",
      caseStudy: vid.caseStudy || "Murder Investigation",
      videoUrl: vid.videoUrl || "/videos/investigation.mp4",
      durationLabel: vid.durationLabel || "12 mins",
      description: vid.description || "",
      isActive: vid.isActive !== false,
      order: vid.order || 0,
    });
    setVideoModalOpen(true);
  };

  const saveVideoWithForm = async (targetVideoId, targetForm, closeModalOnSuccess) => {
    setBanner({ type: "", message: "" });
    try {
      let resolvedVideoUrl = String(targetForm.videoUrl || "").trim();

      if (videoFile) {
        setVideoUploading(true);
        setVideoUploadProgress(0);
        const formData = new FormData();
        formData.append("video", videoFile);

        const uploadRes = await axios.post(
          `${API_BASE}/admin/videos/upload`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            withCredentials: true,
            onUploadProgress: (progressEvent) => {
              if (!progressEvent.total) return;
              const pct = Math.round(
                (progressEvent.loaded * 100) / progressEvent.total
              );
              setVideoUploadProgress(pct);
            },
          }
        );

        if (!uploadRes.data?.videoUrl) {
          throw new Error("Video upload did not return a file URL.");
        }
        resolvedVideoUrl = uploadRes.data.videoUrl;
      }

      if (!resolvedVideoUrl) {
        setBanner({
          type: "error",
          message: "Please select a video file to upload or enter a video URL.",
        });
        setVideoUploading(false);
        return;
      }

      const payload = {
        ...targetForm,
        videoUrl: resolvedVideoUrl,
      };

      if (targetVideoId) {
        await axios.put(
          `${API_BASE}/admin/videos/${targetVideoId}`,
          payload,
          authHeaders
        );
        setBanner({
          type: "success",
          message: videoFile
            ? "New video file uploaded and module updated."
            : "Training video updated.",
        });
      } else {
        await axios.post(`${API_BASE}/admin/videos`, payload, authHeaders);
        setBanner({
          type: "success",
          message: videoFile
            ? "Video file uploaded and training module created."
            : "Training video added.",
        });
      }
      resetVideoFileSelection();
      if (closeModalOnSuccess) {
        setVideoModalOpen(false);
      }
      handleManualRefresh();
    } catch (err) {
      setBanner({
        type: "error",
        message:
          err.response?.data?.message || err.message || "Unable to save video.",
      });
    } finally {
      setVideoUploading(false);
    }
  };

  const handleSaveVideo = async (e) => {
    e.preventDefault();
    await saveVideoWithForm(editingVideoId, videoForm, true);
  };

  const handleSaveInlineVideo = async (e) => {
    e.preventDefault();
    await saveVideoWithForm(inlineVideoId, inlineVideoForm, false);
  };

  const handleDeleteVideo = async (vid) => {
    try {
      await axios.delete(`${API_BASE}/admin/videos/${vid._id}`, authHeaders);
      setBanner({ type: "success", message: `Deleted video "${vid.title}".` });
      handleManualRefresh();
    } catch (err) {
      setBanner({
        type: "error",
        message: err.response?.data?.message || "Unable to delete video.",
      });
    }
  };

  // QUIZ / ASSESSMENT CRUD HANDLERS
  const openCreateQuizModal = (defaultCategory = "Murder Investigation") => {
    setEditingQuizId(null);
    setQuizForm({
      slug: "",
      quizKind: "custom",
      isBuiltInFirQuiz: false,
      isBuiltInCase1: false,
      assessmentName: "",
      moduleCategory:
        typeof defaultCategory === "string"
          ? defaultCategory
          : "Murder Investigation",
      description: "",
      durationMinutes: 30,
      totalMarks: 10,
      passingPercentage: 60,
      status: "published",
      questions: [buildNewQuestionRow(0, false)],
    });
    setQuizExpandedMap({ 0: true });
    setQuizModalOpen(true);
  };

  const openEditQuizModal = (qz) => {
    setEditingQuizId(qz._id);
    const mapped = mapAssessmentToEditorForm(qz);
    setQuizForm(mapped);
    const initialExpanded = {};
    if (mapped.questions.length <= 6) {
      mapped.questions.forEach((_, idx) => {
        initialExpanded[idx] = true;
      });
    } else if (mapped.questions.length > 0) {
      initialExpanded[0] = true;
    }
    setQuizExpandedMap(initialExpanded);
    setQuizModalOpen(true);
  };

  const handleSaveQuiz = async (e) => {
    e.preventDefault();
    setBanner({ type: "", message: "" });
    const payload = serializeQuizFormForApi(quizForm);
    if (payload.questions.some((q) => !q.prompt)) {
      setBanner({
        type: "error",
        message: "Every question must have non-empty question text.",
      });
      return;
    }
    setQuizSaving(true);
    try {
      if (editingQuizId) {
        await axios.put(
          `${API_BASE}/admin/assessments/${editingQuizId}`,
          payload,
          authHeaders
        );
        setBanner({
          type: "success",
          message: `"${payload.assessmentName}" updated and synced live.`,
        });
      } else {
        await axios.post(
          `${API_BASE}/admin/assessments`,
          payload,
          authHeaders
        );
        setBanner({ type: "success", message: "New quiz assessment created." });
      }
      setQuizModalOpen(false);
      handleManualRefresh();
    } catch (err) {
      setBanner({
        type: "error",
        message: err.response?.data?.message || "Unable to save quiz assessment.",
      });
    } finally {
      setQuizSaving(false);
    }
  };

  const handleSaveInlineQuiz = async (e) => {
    e.preventDefault();
    if (!inlineQuizId) return;
    setBanner({ type: "", message: "" });
    const payload = serializeQuizFormForApi(inlineQuizForm);
    if (payload.questions.some((q) => !q.prompt)) {
      setBanner({
        type: "error",
        message: "Every question must have non-empty question text.",
      });
      return;
    }
    setInlineQuizSaving(true);
    try {
      await axios.put(
        `${API_BASE}/admin/assessments/${inlineQuizId}`,
        payload,
        authHeaders
      );
      setBanner({
        type: "success",
        message: `"${payload.assessmentName}" saved and synced live.`,
      });
      handleManualRefresh();
    } catch (err) {
      setBanner({
        type: "error",
        message: err.response?.data?.message || "Unable to save quiz assessment.",
      });
    } finally {
      setInlineQuizSaving(false);
    }
  };

  const handleResetInlineQuiz = async () => {
    if (!inlineQuizId) return;
    if (
      !window.confirm(
        `Restore "${inlineQuizForm.assessmentName}" back to its default questions?`
      )
    ) {
      return;
    }
    setBanner({ type: "", message: "" });
    setInlineQuizSaving(true);
    try {
      const res = await axios.post(
        `${API_BASE}/admin/assessments/${inlineQuizId}/reset`,
        {},
        authHeaders
      );
      if (res.data?.assessment) {
        setInlineQuizForm(mapAssessmentToEditorForm(res.data.assessment));
      }
      setBanner({
        type: "success",
        message:
          res.data?.message || "Assessment restored to default questions.",
      });
      handleManualRefresh();
    } catch (err) {
      setBanner({
        type: "error",
        message:
          err.response?.data?.message || "Unable to restore default questions.",
      });
    } finally {
      setInlineQuizSaving(false);
    }
  };

  const handleSelectCase = (caseSlug) => {
    resetVideoFileSelection();
    updateAdminNavState({
      tab: "cases",
      caseSlug: caseSlug || null,
      murderCaseId: null,
      moduleSlug: null,
    });
    setBanner({ type: "", message: "" });
  };

  const handleSelectMurderCase = (murderCaseId) => {
    resetVideoFileSelection();
    updateAdminNavState((prev) => ({
      ...prev,
      tab: "cases",
      murderCaseId: murderCaseId || null,
      moduleSlug: null,
    }));
    setBanner({ type: "", message: "" });
  };

  const handleSelectModule = (moduleSlug) => {
    resetVideoFileSelection();
    setVideoSourceMode("upload");
    updateAdminNavState((prev) => ({
      ...prev,
      tab: "cases",
      moduleSlug: moduleSlug || null,
    }));
    setBanner({ type: "", message: "" });
    if (moduleSlug) {
      syncInlineModuleForms(moduleSlug, videos, assessments);
    }
  };

  useEffect(() => {
    if (!adminPopSyncRef) return undefined;
    adminPopSyncRef.current = (restoredNav) => {
      resetVideoFileSelection();
      setBanner({ type: "", message: "" });
      if (restoredNav?.moduleSlug) {
        setVideoSourceMode("upload");
        syncInlineModuleForms(restoredNav.moduleSlug, videos, assessments);
      }
    };
    return () => {
      adminPopSyncRef.current = null;
    };
  }, [
    adminPopSyncRef,
    assessments,
    resetVideoFileSelection,
    syncInlineModuleForms,
    videos,
  ]);

  const handleResetQuiz = async (qz) => {
    const targetId = qz?._id || editingQuizId;
    if (!targetId) return;
    if (
      !window.confirm(
        `Restore "${qz?.assessmentName || quizForm.assessmentName}" back to its default questions?`
      )
    ) {
      return;
    }
    setBanner({ type: "", message: "" });
    setQuizSaving(true);
    try {
      const res = await axios.post(
        `${API_BASE}/admin/assessments/${targetId}/reset`,
        {},
        authHeaders
      );
      if (res.data?.assessment && quizModalOpen) {
        const mapped = mapAssessmentToEditorForm(res.data.assessment);
        setQuizForm(mapped);
      }
      setBanner({
        type: "success",
        message:
          res.data?.message || "Assessment restored to default questions.",
      });
      handleManualRefresh();
    } catch (err) {
      setBanner({
        type: "error",
        message:
          err.response?.data?.message || "Unable to restore default questions.",
      });
    } finally {
      setQuizSaving(false);
    }
  };

  const handleDeleteQuiz = async (qz) => {
    try {
      await axios.delete(
        `${API_BASE}/admin/assessments/${qz._id}`,
        authHeaders
      );
      setBanner({
        type: "success",
        message: `Deleted quiz "${qz.assessmentName}".`,
      });
      handleManualRefresh();
    } catch (err) {
      setBanner({
        type: "error",
        message: err.response?.data?.message || "Unable to delete assessment.",
      });
    }
  };

  // USER MANAGEMENT HANDLERS
  const openCreateUserModal = () => {
    setEditingUserId(null);
    setUserForm({
      username: "",
      fullName: "",
      designation: "",
      mobileNumber: "",
      email: "",
      gender: "Male",
      password: "",
      role: "user",
    });
    setUserModalOpen(true);
  };

  const openEditUserModal = (usr) => {
    setEditingUserId(usr.id);
    setUserForm({
      username: usr.username || "",
      fullName: usr.fullName || "",
      designation: usr.designation || "",
      mobileNumber: usr.mobileNumber || "",
      email: usr.email || "",
      gender: usr.gender || "Male",
      password: "",
      role: usr.role || "user",
    });
    setUserModalOpen(true);
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    setBanner({ type: "", message: "" });
    try {
      if (editingUserId) {
        const {
          username,
          fullName,
          designation,
          mobileNumber,
          gender,
          role,
        } = userForm;
        await axios.put(
          `${API_BASE}/admin/users/${editingUserId}`,
          { username, fullName, designation, mobileNumber, gender, role },
          authHeaders
        );
        setBanner({ type: "success", message: "User details updated." });
      } else {
        await axios.post(`${API_BASE}/admin/users`, userForm, authHeaders);
        setBanner({ type: "success", message: "New user account created." });
      }
      setUserModalOpen(false);
      handleManualRefresh();
    } catch (err) {
      setBanner({
        type: "error",
        message: err.response?.data?.message || "Unable to save user account.",
      });
    }
  };

  const handleInspectUser = async (usr) => {
    try {
      const res = await axios.get(
        `${API_BASE}/admin/users/${usr.id}`,
        authHeaders
      );
      setInspectedUser(res.data);
    } catch (err) {
      setBanner({
        type: "error",
        message: err.response?.data?.message || "Unable to fetch user records.",
      });
    }
  };

  const handleDeleteUser = async (usr) => {
    try {
      await axios.delete(`${API_BASE}/admin/users/${usr.id}`, authHeaders);
      setBanner({
        type: "success",
        message: `Removed user account "${usr.fullName}".`,
      });
      handleManualRefresh();
    } catch (err) {
      setBanner({
        type: "error",
        message: err.response?.data?.message || "Unable to delete user.",
      });
    }
  };

  // Filtered Views
  const filteredUsers = useMemo(() => {
    const q = userQuery.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      [u.fullName, u.email, u.username, u.designation, u.role]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [users, userQuery]);

  const filteredVideos = useMemo(() => {
    const q = videoQuery.trim().toLowerCase();
    if (!q) return videos;
    return videos.filter((v) =>
      [v.title, v.moduleSlug, v.caseStudy, v.description]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q))
    );
  }, [videos, videoQuery]);

  const filteredQuizzes = useMemo(() => {
    const q = quizQuery.trim().toLowerCase();
    if (!q) return assessments;
    return assessments.filter((a) =>
      [a.assessmentName, a.moduleCategory, a.slug, a.status]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q))
    );
  }, [assessments, quizQuery]);

  const filteredResults = useMemo(() => {
    const q = resultQuery.trim().toLowerCase();
    if (!q) return results;
    return results.filter((r) =>
      [
        r.assessmentName,
        r.user?.fullName,
        r.user?.email,
        r.user?.designation,
      ]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q))
    );
  }, [results, resultQuery]);

  const stats = overview?.stats || {
    totalUsers: 0,
    totalAdmins: 1,
    totalAccounts: 1,
    totalVideos: 0,
    activeVideos: 0,
    totalAssessments: 0,
    totalResults: 0,
    passedResults: 0,
    passRate: 0,
    totalFirs: 0,
  };

  return (
    <div className={`adm-page ${dark ? "dark-mode" : ""}`}>
      {/* TOP BAR */}
      <header className="adm-topbar">
        <div className="adm-topbar-inner">
          <div className="adm-top-left">
            <button type="button" className="adm-top-btn" onClick={onBackHome}>
              <ArrowLeft size={16} />
              <span>Portal Home</span>
            </button>
            <button
              type="button"
              className="adm-top-btn adm-btn-accent"
              onClick={onOpenMurder}
            >
              <BookOpen size={16} />
              <span>Murder Module</span>
            </button>
          </div>

          <div className="adm-brand">
            <img src="/emblem.svg" alt="Government Emblem" />
            <div>
              <strong>SVPNPA Admin Command Center</strong>
              <span>
                Signed in as {adminUser?.fullName || "Administrator"} (
                {adminUser?.username || adminUser?.email})
              </span>
            </div>
          </div>

          <div className="adm-top-right">
            <button
              type="button"
              className="adm-icon-btn"
              onClick={handleManualRefresh}
              disabled={refreshing}
              title="Refresh all admin records"
              aria-label="Refresh admin data"
            >
              <RefreshCw size={17} className={refreshing ? "adm-spin" : ""} />
            </button>
            {onToggleDark && (
              <button
                type="button"
                className="adm-icon-btn"
                onClick={onToggleDark}
                title="Toggle Dark Mode"
                aria-label="Toggle Dark Mode"
              >
                <SunMoon size={17} />
              </button>
            )}
            <button type="button" className="adm-logout-btn" onClick={onLogout}>
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* SECTION NAVIGATION */}
      <nav className="adm-subnav" aria-label="Admin sections">
        <div className="adm-subnav-inner">
          {[
            { id: "cases", label: "Investigation", icon: FolderOpen },
            { id: "overview", label: "Overview", icon: LayoutDashboard },
            { id: "videos", label: `Videos (${videos.length})`, icon: Video },
            {
              id: "quizzes",
              label: `Quizzes & Scores (${assessments.length})`,
              icon: ClipboardCheck,
            },
            { id: "users", label: `Users (${users.length})`, icon: Users },
            { id: "firs", label: `FIR Records (${firs.length})`, icon: FileText },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                className={`adm-tab-btn ${activeTab === tab.id ? "active" : ""}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <main className="adm-main">
        {banner.message && (
          <div
            className={`adm-alert ${
              banner.type === "error" ? "adm-alert-error" : "adm-alert-success"
            }`}
            role="status"
          >
            {banner.type === "error" ? (
              <AlertCircle size={18} />
            ) : (
              <CheckCircle2 size={18} />
            )}
            <span>{banner.message}</span>
            <button
              type="button"
              className="adm-alert-close"
              onClick={() => setBanner({ type: "", message: "" })}
              aria-label="Close message"
            >
              <X size={15} />
            </button>
          </div>
        )}

        {loading ? (
          <div className="adm-loading">Loading Admin Dashboard data...</div>
        ) : (
          <>
            {/* CASE STUDIES & MODULES WORKSPACE (CARD-DRIVEN) */}
            {activeTab === "cases" && (
              <div className="adm-stack">
                {!selectedCaseSlug && (
                  <section className="adm-kpi-grid">
                    <article className="adm-kpi-card">
                      <div className="adm-kpi-icon kpi-blue">
                        <Users size={22} />
                      </div>
                      <div>
                        <span>Registered Accounts</span>
                        <strong>{stats.totalAccounts}</strong>
                        <p>
                          {stats.totalUsers} Officers • {stats.totalAdmins} Admin
                        </p>
                      </div>
                    </article>
                    <article className="adm-kpi-card">
                      <div className="adm-kpi-icon kpi-gold">
                        <Video size={22} />
                      </div>
                      <div>
                        <span>Training Videos</span>
                        <strong>{stats.totalVideos}</strong>
                        <p>{stats.activeVideos} active on portal</p>
                      </div>
                    </article>
                    <article className="adm-kpi-card">
                      <div className="adm-kpi-icon kpi-green">
                        <Award size={22} />
                      </div>
                      <div>
                        <span>Quiz Submissions</span>
                        <strong>{stats.totalResults}</strong>
                        <p>
                          {stats.passRate}% pass rate ({stats.totalAssessments}{" "}
                          quizzes)
                        </p>
                      </div>
                    </article>
                    <article className="adm-kpi-card">
                      <div className="adm-kpi-icon kpi-purple">
                        <FileText size={22} />
                      </div>
                      <div>
                        <span>FIR Submissions</span>
                        <strong>{stats.totalFirs}</strong>
                        <p>Saved in MongoDB quizDB</p>
                      </div>
                    </article>
                  </section>
                )}

                <AdminCaseWorkspace
                  selectedCaseSlug={selectedCaseSlug}
                  selectedMurderCaseId={selectedMurderCaseId}
                  selectedModuleSlug={selectedModuleSlug}
                  onSelectCase={handleSelectCase}
                  onSelectMurderCase={handleSelectMurderCase}
                  onSelectModule={handleSelectModule}
                  videos={videos}
                  assessments={assessments}
                  results={results}
                  firs={firs}
                  onOpenTrainingVideo={onOpenTrainingVideo}
                  onOpenQuiz={onOpenQuiz}
                  onOpenFIRQuiz={onOpenFIRQuiz}
                  onOpenFIRs={onOpenFIRs}
                  onOpenCreateVideoForCase={openCreateVideoModal}
                  onOpenCreateQuizForCase={openCreateQuizModal}
                  onOpenEditVideoModal={openEditVideoModal}
                  onOpenEditQuizModal={openEditQuizModal}
                  inlineQuizId={inlineQuizId}
                  inlineQuizForm={inlineQuizForm}
                  setInlineQuizForm={setInlineQuizForm}
                  inlineQuizExpandedMap={inlineQuizExpandedMap}
                  setInlineQuizExpandedMap={setInlineQuizExpandedMap}
                  inlineQuizSaving={inlineQuizSaving}
                  onSaveInlineQuiz={handleSaveInlineQuiz}
                  onResetInlineQuiz={handleResetInlineQuiz}
                  inlineVideoId={inlineVideoId}
                  inlineVideoForm={inlineVideoForm}
                  setInlineVideoForm={setInlineVideoForm}
                  videoSourceMode={videoSourceMode}
                  setVideoSourceMode={setVideoSourceMode}
                  videoFile={videoFile}
                  videoLocalPreviewUrl={videoLocalPreviewUrl}
                  videoUploading={videoUploading}
                  videoUploadProgress={videoUploadProgress}
                  onVideoFileChange={handleVideoFileChange}
                  onClearVideoFile={resetVideoFileSelection}
                  onSaveInlineVideo={handleSaveInlineVideo}
                  onPreviewVideo={setPreviewVideo}
                />
              </div>
            )}

            {/* OVERVIEW TAB */}
            {activeTab === "overview" && (
              <div className="adm-stack">
                <section className="adm-kpi-grid">
                  <article className="adm-kpi-card">
                    <div className="adm-kpi-icon kpi-blue">
                      <Users size={22} />
                    </div>
                    <div>
                      <span>Registered Accounts</span>
                      <strong>{stats.totalAccounts}</strong>
                      <p>
                        {stats.totalUsers} Officers • {stats.totalAdmins} Admin
                      </p>
                    </div>
                  </article>

                  <article className="adm-kpi-card">
                    <div className="adm-kpi-icon kpi-gold">
                      <Video size={22} />
                    </div>
                    <div>
                      <span>Training Videos</span>
                      <strong>{stats.totalVideos}</strong>
                      <p>{stats.activeVideos} active on portal</p>
                    </div>
                  </article>

                  <article className="adm-kpi-card">
                    <div className="adm-kpi-icon kpi-green">
                      <Award size={22} />
                    </div>
                    <div>
                      <span>Quiz Submissions</span>
                      <strong>{stats.totalResults}</strong>
                      <p>
                        {stats.passRate}% pass rate ({stats.totalAssessments}{" "}
                        quizzes)
                      </p>
                    </div>
                  </article>

                  <article className="adm-kpi-card">
                    <div className="adm-kpi-icon kpi-purple">
                      <FileText size={22} />
                    </div>
                    <div>
                      <span>FIR Submissions</span>
                      <strong>{stats.totalFirs}</strong>
                      <p>Saved in MongoDB quizDB</p>
                    </div>
                  </article>
                </section>

                <section className="adm-card">
                  <div className="adm-card-head">
                    <div>
                      <h2>Quick Administrative Controls</h2>
                      <p>
                        Open Case Studies (Murder → FIR / SOC) or jump to any
                        section
                      </p>
                    </div>
                  </div>
                  <div className="adm-quick-actions">
                    <button
                      type="button"
                      className="adm-quick-btn"
                      onClick={() => {
                        setActiveTab("cases");
                        handleSelectCase("murder");
                      }}
                    >
                      <FilePlus size={18} />
                      <span>Open Murder Case Controls</span>
                    </button>
                    <button
                      type="button"
                      className="adm-quick-btn"
                      onClick={() => {
                        setActiveTab("cases");
                        handleSelectCase("murder");
                        handleSelectMurderCase("murder-1");
                        handleSelectModule("murder-soc");
                      }}
                    >
                      <ClipboardCheck size={18} />
                      <span>Operate SOC Module</span>
                      <ChevronRight size={15} />
                    </button>
                    <button
                      type="button"
                      className="adm-quick-btn"
                      onClick={() => {
                        setActiveTab("cases");
                        handleSelectCase("murder");
                        handleSelectMurderCase("murder-1");
                        handleSelectModule("murder-fir");
                      }}
                    >
                      <FileText size={18} />
                      <span>Operate FIR Module</span>
                      <ChevronRight size={15} />
                    </button>
                    <button
                      type="button"
                      className="adm-quick-btn"
                      onClick={() => setActiveTab("users")}
                    >
                      <Users size={18} />
                      <span>Manage Users & Officers</span>
                    </button>
                    {onOpenFIRQuiz && (
                      <button
                        type="button"
                        className="adm-quick-btn adm-quick-outline"
                        onClick={onOpenFIRQuiz}
                      >
                        <PlayCircle size={18} />
                        <span>Open Live FIR Quiz</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className="adm-quick-btn adm-quick-outline"
                      onClick={onOpenQuiz}
                    >
                      <PlayCircle size={18} />
                      <span>Open Live Case 1 SOC Quiz</span>
                    </button>
                  </div>
                </section>

                <section className="adm-two-col">
                  <div className="adm-card">
                    <div className="adm-card-head">
                      <div>
                        <h2>Recent Officer Quiz Results</h2>
                        <p>Latest submissions across all accounts</p>
                      </div>
                      <button
                        type="button"
                        className="adm-link-btn"
                        onClick={() => setActiveTab("quizzes")}
                      >
                        View All
                      </button>
                    </div>
                    {results.length === 0 ? (
                      <p className="adm-muted">No quiz submissions recorded yet.</p>
                    ) : (
                      <div className="adm-table-wrap">
                        <table className="adm-table">
                          <thead>
                            <tr>
                              <th>Officer</th>
                              <th>Score</th>
                              <th>Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {results.slice(0, 6).map((r) => (
                              <tr key={r._id}>
                                <td>
                                  <strong>{r.user?.fullName || "Officer"}</strong>
                                  <div className="adm-subtext">
                                    {r.user?.email || ""}
                                  </div>
                                </td>
                                <td>
                                  {r.obtainedMarks}/{r.totalMarks} (
                                  <strong>{r.percentage}%</strong>)
                                </td>
                                <td>
                                  <span
                                    className={`adm-pill ${
                                      r.passed ? "pill-pass" : "pill-review"
                                    }`}
                                  >
                                    {r.passed ? "Passed" : "Needs Review"}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  <div className="adm-card">
                    <div className="adm-card-head">
                      <div>
                        <h2>Recent Registered Accounts</h2>
                        <p>Newest trainees and officers in quizDB</p>
                      </div>
                      <button
                        type="button"
                        className="adm-link-btn"
                        onClick={() => setActiveTab("users")}
                      >
                        Manage Users
                      </button>
                    </div>
                    <div className="adm-table-wrap">
                      <table className="adm-table">
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Role</th>
                            <th>Attempts</th>
                          </tr>
                        </thead>
                        <tbody>
                          {users.slice(0, 6).map((u) => (
                            <tr key={u.id}>
                              <td>
                                <strong>{u.fullName}</strong>
                                <div className="adm-subtext">{u.email}</div>
                              </td>
                              <td>
                                <span
                                  className={`adm-pill ${
                                    u.role === "admin"
                                      ? "pill-admin"
                                      : "pill-user"
                                  }`}
                                >
                                  {u.role}
                                </span>
                              </td>
                              <td>{u.metrics?.attemptCount || 0}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {/* VIDEOS TAB */}
            {activeTab === "videos" && (
              <div className="adm-stack">
                <section className="adm-card">
                  <div className="adm-toolbar">
                    <div className="adm-search-box">
                      <Search size={16} />
                      <input
                        type="search"
                        value={videoQuery}
                        onChange={(e) => setVideoQuery(e.target.value)}
                        placeholder="Search videos by title, module slug, or topic..."
                      />
                    </div>
                    <button
                      type="button"
                      className="adm-primary-btn"
                      onClick={openCreateVideoModal}
                    >
                      <Plus size={16} />
                      <span>Add Training Video</span>
                    </button>
                  </div>

                  <div className="adm-table-wrap">
                    <table className="adm-table">
                      <thead>
                        <tr>
                          <th>Module / Title</th>
                          <th>Slug</th>
                          <th>Video Source URL</th>
                          <th>Duration</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredVideos.map((vid) => (
                          <tr key={vid._id}>
                            <td>
                              <strong>{vid.title}</strong>
                              <div className="adm-subtext">{vid.caseStudy}</div>
                            </td>
                            <td className="adm-mono">{vid.moduleSlug}</td>
                            <td className="adm-mono adm-truncate">
                              <span
                                className={`adm-pill ${
                                  String(vid.videoUrl || "").startsWith("/uploads/")
                                    ? "pill-admin"
                                    : "pill-user"
                                }`}
                                style={{ marginRight: 6 }}
                              >
                                {String(vid.videoUrl || "").startsWith("/uploads/")
                                  ? "Uploaded File"
                                  : "URL / Static"}
                              </span>
                              {vid.videoUrl}
                            </td>
                            <td>{vid.durationLabel}</td>
                            <td>
                              <span
                                className={`adm-pill ${
                                  vid.isActive ? "pill-pass" : "pill-review"
                                }`}
                              >
                                {vid.isActive ? "Active" : "Hidden"}
                              </span>
                            </td>
                            <td>
                              <div className="adm-row-actions">
                                <button
                                  type="button"
                                  className="adm-act-btn"
                                  onClick={() => setPreviewVideo(vid)}
                                  title="Watch video preview"
                                >
                                  <PlayCircle size={15} />
                                  <span>Play</span>
                                </button>
                                <button
                                  type="button"
                                  className="adm-act-btn"
                                  onClick={() =>
                                    onOpenTrainingVideo?.(vid.moduleSlug)
                                  }
                                  title="Open full training page"
                                >
                                  <Eye size={15} />
                                  <span>Open</span>
                                </button>
                                <button
                                  type="button"
                                  className="adm-act-btn"
                                  onClick={() => openEditVideoModal(vid)}
                                  title="Edit or replace video file"
                                >
                                  <Edit3 size={15} />
                                  <span>Change Video</span>
                                </button>
                                <button
                                  type="button"
                                  className="adm-act-btn adm-act-danger"
                                  onClick={() => handleDeleteVideo(vid)}
                                  title="Delete video"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>
            )}

            {/* QUIZZES & RESULTS TAB */}
            {activeTab === "quizzes" && (
              <div className="adm-stack">
                <section className="adm-card">
                  <div className="adm-card-head">
                    <div>
                      <h2>Quiz & Assessment Catalog</h2>
                      <p>
                        Edit FIR Pre-Registration Quiz &amp; Case 1 SOC
                        questions directly — saved edits sync live to trainees
                      </p>
                    </div>
                    <div className="adm-row-actions">
                      {onOpenFIRQuiz && (
                        <button
                          type="button"
                          className="adm-outline-btn"
                          onClick={onOpenFIRQuiz}
                        >
                          <PlayCircle size={15} />
                          <span>Open FIR Quiz</span>
                        </button>
                      )}
                      <button
                        type="button"
                        className="adm-outline-btn"
                        onClick={onOpenQuiz}
                      >
                        <PlayCircle size={15} />
                        <span>Open SOC Case 1 Quiz</span>
                      </button>
                      <button
                        type="button"
                        className="adm-primary-btn"
                        onClick={openCreateQuizModal}
                      >
                        <Plus size={16} />
                        <span>Add Assessment</span>
                      </button>
                    </div>
                  </div>

                  <div className="adm-toolbar">
                    <div className="adm-search-box">
                      <Search size={16} />
                      <input
                        type="search"
                        value={quizQuery}
                        onChange={(e) => setQuizQuery(e.target.value)}
                        placeholder="Search assessments..."
                      />
                    </div>
                  </div>

                  <div className="adm-quiz-list">
                    {filteredQuizzes.map((qz) => {
                      const isFirBuiltIn =
                        qz.isBuiltInFirQuiz || qz.slug === "fir-pre-quiz";
                      const isSocBuiltIn =
                        qz.isBuiltInCase1 || qz.slug === "murder-soc-case-1";
                      const isBuiltIn = isFirBuiltIn || isSocBuiltIn;

                      return (
                        <article key={qz._id} className="adm-quiz-item">
                          <div className="adm-quiz-top">
                            <div>
                              <div className="adm-quiz-badges">
                                <span
                                  className={`adm-pill ${
                                    qz.status === "published"
                                      ? "pill-pass"
                                      : "pill-review"
                                  }`}
                                >
                                  {qz.status}
                                </span>
                                {isFirBuiltIn && (
                                  <span className="adm-pill pill-admin">
                                    FIR Pre-Quiz
                                  </span>
                                )}
                                {isSocBuiltIn && (
                                  <span className="adm-pill pill-admin">
                                    SOC Case 1
                                  </span>
                                )}
                                <span className="adm-mono">{qz.slug}</span>
                              </div>
                              <h3>{qz.assessmentName}</h3>
                              <p>
                                {qz.description || "No description provided."}
                              </p>
                              <div className="adm-quiz-meta">
                                <span>{qz.durationMinutes} mins</span>
                                <span>{qz.totalMarks} Total Marks</span>
                                <span>Pass: {qz.passingPercentage}%</span>
                                <span>
                                  {(qz.questions || []).length} Questions
                                </span>
                              </div>
                            </div>

                            <div className="adm-row-actions">
                              {isFirBuiltIn && onOpenFIRQuiz && (
                                <button
                                  type="button"
                                  className="adm-act-btn"
                                  onClick={onOpenFIRQuiz}
                                >
                                  <PlayCircle size={15} />
                                  <span>Open FIR Quiz</span>
                                </button>
                              )}
                              {isSocBuiltIn && (
                                <button
                                  type="button"
                                  className="adm-act-btn"
                                  onClick={onOpenQuiz}
                                >
                                  <PlayCircle size={15} />
                                  <span>Open SOC Quiz</span>
                                </button>
                              )}
                              <button
                                type="button"
                                className="adm-act-btn"
                                onClick={() => openEditQuizModal(qz)}
                              >
                                <Edit3 size={15} />
                                <span>Edit Questions</span>
                              </button>
                              {isBuiltIn && (
                                <button
                                  type="button"
                                  className="adm-act-btn"
                                  onClick={() => handleResetQuiz(qz)}
                                  title="Restore default questions"
                                >
                                  <RotateCcw size={14} />
                                  <span>Reset</span>
                                </button>
                              )}
                              {!isBuiltIn && (
                                <button
                                  type="button"
                                  className="adm-act-btn adm-act-danger"
                                  onClick={() => handleDeleteQuiz(qz)}
                                >
                                  <Trash2 size={15} />
                                </button>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>

                <section className="adm-card">
                  <div className="adm-card-head">
                    <div>
                      <h2>All Officers&apos; Assessment Submissions</h2>
                      <p>Complete quiz score history across all users</p>
                    </div>
                  </div>

                  <div className="adm-toolbar">
                    <div className="adm-search-box">
                      <Search size={16} />
                      <input
                        type="search"
                        value={resultQuery}
                        onChange={(e) => setResultQuery(e.target.value)}
                        placeholder="Search results by officer name, email, or assessment..."
                      />
                    </div>
                  </div>

                  {filteredResults.length === 0 ? (
                    <p className="adm-muted">No assessment submissions found.</p>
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
                            <th>Submitted At</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredResults.map((r) => (
                            <tr key={r._id}>
                              <td>
                                <strong>{r.user?.fullName || "Unknown"}</strong>
                                <div className="adm-subtext">
                                  {r.user?.email || ""} •{" "}
                                  {r.user?.designation || ""}
                                </div>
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
                                  <span>
                                    {r.passed ? "Passed" : "Needs Review"}
                                  </span>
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
              </div>
            )}

            {/* USERS TAB */}
            {activeTab === "users" && (
              <div className="adm-stack">
                <section className="adm-card">
                  <div className="adm-toolbar">
                    <div className="adm-search-box">
                      <Search size={16} />
                      <input
                        type="search"
                        value={userQuery}
                        onChange={(e) => setUserQuery(e.target.value)}
                        placeholder="Search users by name, email, username, or designation..."
                      />
                    </div>
                    <button
                      type="button"
                      className="adm-primary-btn"
                      onClick={openCreateUserModal}
                    >
                      <UserPlus size={16} />
                      <span>Add Officer / Admin</span>
                    </button>
                  </div>

                  <div className="adm-table-wrap">
                    <table className="adm-table">
                      <thead>
                        <tr>
                          <th>Officer / User</th>
                          <th>Designation & Mobile</th>
                          <th>Role</th>
                          <th>Quiz Stats</th>
                          <th>FIRs</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredUsers.map((usr) => {
                          const isSelf = usr.id === adminUser?.id;
                          return (
                            <tr key={usr.id}>
                              <td>
                                <strong>{usr.fullName}</strong>
                                <div className="adm-subtext">
                                  {usr.email}
                                  {usr.username ? ` (@${usr.username})` : ""}
                                </div>
                              </td>
                              <td>
                                <div>{usr.designation}</div>
                                <div className="adm-subtext">
                                  {usr.mobileNumber} • {usr.gender}
                                </div>
                              </td>
                              <td>
                                <span
                                  className={`adm-pill ${
                                    usr.role === "admin"
                                      ? "pill-admin"
                                      : "pill-user"
                                  }`}
                                >
                                  <ShieldCheck size={12} />
                                  <span>{usr.role}</span>
                                </span>
                              </td>
                              <td>
                                <div>
                                  {usr.metrics?.attemptCount || 0} attempts
                                </div>
                                <div className="adm-subtext">
                                  Avg: {usr.metrics?.avgPercentage || 0}% • Best:{" "}
                                  {usr.metrics?.bestPercentage || 0}%
                                </div>
                              </td>
                              <td>{usr.metrics?.firCount || 0}</td>
                              <td>
                                <div className="adm-row-actions">
                                  <button
                                    type="button"
                                    className="adm-act-btn"
                                    onClick={() => handleInspectUser(usr)}
                                    title="Inspect user dashboard records"
                                  >
                                    <Eye size={15} />
                                    <span>View</span>
                                  </button>
                                  <button
                                    type="button"
                                    className="adm-act-btn"
                                    onClick={() => openEditUserModal(usr)}
                                    title="Edit user"
                                  >
                                    <Edit3 size={15} />
                                  </button>
                                  <button
                                    type="button"
                                    className="adm-act-btn adm-act-danger"
                                    disabled={isSelf}
                                    onClick={() => handleDeleteUser(usr)}
                                    title={
                                      isSelf
                                        ? "Cannot delete active admin"
                                        : "Delete user"
                                    }
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>
            )}

            {/* FIR RECORDS TAB */}
            {activeTab === "firs" && (
              <section className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>Officer FIR Submissions</h2>
                    <p>Training FIR entries synced to MongoDB quizDB</p>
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
                              <div className="adm-subtext">
                                {f.user?.email || ""}
                              </div>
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
          </>
        )}
      </main>

      {/* VIDEO PREVIEW MODAL */}
      {previewVideo && (
        <div
          className="adm-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Training Video Preview"
        >
          <div className="adm-modal adm-modal-wide">
            <div className="adm-modal-head">
              <h3>
                {previewVideo.title} ({previewVideo.durationLabel})
              </h3>
              <button
                type="button"
                className="adm-close-btn"
                onClick={() => setPreviewVideo(null)}
              >
                <X size={18} />
              </button>
            </div>
            <video
              src={resolveMediaUrl(previewVideo.videoUrl)}
              controls
              autoPlay
              className="adm-video-player"
            />
            <p className="adm-muted">{previewVideo.description}</p>
          </div>
        </div>
      )}

      {/* ADD / EDIT VIDEO MODAL */}
      {videoModalOpen && (
        <div className="adm-modal-backdrop" role="dialog" aria-modal="true">
          <div className="adm-modal adm-modal-wide">
            <div className="adm-modal-head">
              <h3>
                {editingVideoId
                  ? "Edit / Replace Training Video"
                  : "Add Training Video"}
              </h3>
              <button
                type="button"
                className="adm-close-btn"
                onClick={closeVideoModal}
                disabled={videoUploading}
              >
                <X size={18} />
              </button>
            </div>
            <VideoModuleEditor
              editingVideoId={editingVideoId}
              videoForm={videoForm}
              setVideoForm={setVideoForm}
              videoSourceMode={videoSourceMode}
              setVideoSourceMode={setVideoSourceMode}
              videoFile={videoFile}
              videoLocalPreviewUrl={videoLocalPreviewUrl}
              videoUploading={videoUploading}
              videoUploadProgress={videoUploadProgress}
              onFileChange={handleVideoFileChange}
              onClearFile={resetVideoFileSelection}
              onSubmit={handleSaveVideo}
            />
          </div>
        </div>
      )}

      {/* ADD / EDIT QUIZ MODAL */}
      <AdminQuizEditorModal
        isOpen={quizModalOpen}
        editingQuizId={editingQuizId}
        quizForm={quizForm}
        setQuizForm={setQuizForm}
        expandedMap={quizExpandedMap}
        setExpandedMap={setQuizExpandedMap}
        saving={quizSaving}
        onClose={() => setQuizModalOpen(false)}
        onSave={handleSaveQuiz}
        onResetDefaults={() => handleResetQuiz(null)}
      />

      {/* ADD / EDIT USER MODAL */}
      {userModalOpen && (
        <div className="adm-modal-backdrop" role="dialog" aria-modal="true">
          <div className="adm-modal">
            <div className="adm-modal-head">
              <h3>
                {editingUserId ? "Edit User Account" : "Create User / Admin"}
              </h3>
              <button
                type="button"
                className="adm-close-btn"
                onClick={() => setUserModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            <form className="adm-form" onSubmit={handleSaveUser}>
              <div className="adm-form-grid">
                <div className="adm-field">
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={userForm.fullName}
                    onChange={(e) =>
                      setUserForm((p) => ({ ...p, fullName: e.target.value }))
                    }
                    required
                  />
                </div>
                <div className="adm-field">
                  <label>Designation</label>
                  <input
                    type="text"
                    value={userForm.designation}
                    onChange={(e) =>
                      setUserForm((p) => ({
                        ...p,
                        designation: e.target.value,
                      }))
                    }
                    required
                  />
                </div>
                <div className="adm-field">
                  <label>Email ID</label>
                  <input
                    type="email"
                    value={userForm.email}
                    onChange={(e) =>
                      setUserForm((p) => ({ ...p, email: e.target.value }))
                    }
                    disabled={Boolean(editingUserId)}
                    required
                  />
                </div>
                <div className="adm-field">
                  <label>Mobile Number</label>
                  <input
                    type="tel"
                    value={userForm.mobileNumber}
                    onChange={(e) =>
                      setUserForm((p) => ({
                        ...p,
                        mobileNumber: e.target.value,
                      }))
                    }
                    required
                  />
                </div>
                <div className="adm-field">
                  <label>Gender</label>
                  <select
                    value={userForm.gender}
                    onChange={(e) =>
                      setUserForm((p) => ({ ...p, gender: e.target.value }))
                    }
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="adm-field">
                  <label>Account Role</label>
                  <select
                    value={userForm.role}
                    onChange={(e) =>
                      setUserForm((p) => ({ ...p, role: e.target.value }))
                    }
                  >
                    <option value="user">Officer (user)</option>
                    <option value="admin">Administrator (admin)</option>
                  </select>
                </div>
                <div className="adm-field">
                  <label>User ID / Username (optional)</label>
                  <input
                    type="text"
                    value={userForm.username}
                    onChange={(e) =>
                      setUserForm((p) => ({ ...p, username: e.target.value }))
                    }
                    placeholder="e.g. admin or ips01"
                  />
                </div>
                {!editingUserId && (
                  <div className="adm-field">
                    <label>Initial Password</label>
                    <input
                      type="password"
                      value={userForm.password}
                      onChange={(e) =>
                        setUserForm((p) => ({ ...p, password: e.target.value }))
                      }
                      placeholder="Min 8 chars (A-Z, a-z, 0-9 / symbol)"
                      required
                    />
                  </div>
                )}
              </div>
              <button type="submit" className="adm-primary-btn">
                {editingUserId ? "Save Changes" : "Create Account"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* INSPECT USER DETAILS MODAL */}
      {inspectedUser && (
        <div className="adm-modal-backdrop" role="dialog" aria-modal="true">
          <div className="adm-modal adm-modal-wide">
            <div className="adm-modal-head">
              <h3>Officer Records: {inspectedUser.user?.fullName}</h3>
              <button
                type="button"
                className="adm-close-btn"
                onClick={() => setInspectedUser(null)}
              >
                <X size={18} />
              </button>
            </div>
            <p className="adm-muted">
              {inspectedUser.user?.designation} • {inspectedUser.user?.email} •{" "}
              {inspectedUser.user?.mobileNumber}
            </p>
            <h4>
              Assessment Submissions ({inspectedUser.results?.length || 0})
            </h4>
            {inspectedUser.results?.length ? (
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Assessment</th>
                      <th>Marks</th>
                      <th>Percentage</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inspectedUser.results.map((r) => (
                      <tr key={r._id}>
                        <td>{r.assessmentName}</td>
                        <td>
                          {r.obtainedMarks}/{r.totalMarks}
                        </td>
                        <td>{r.percentage}%</td>
                        <td>{formatDate(r.submittedAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="adm-muted">No assessments attempted yet.</p>
            )}
            <h4>FIR Submissions ({inspectedUser.firs?.length || 0})</h4>
            {inspectedUser.firs?.length ? (
              <ul className="adm-fir-mini-list">
                {inspectedUser.firs.map((f) => (
                  <li key={f._id}>
                    <strong>{f.firNumber}</strong> — {f.policeStation || "PS"} (
                    {formatDate(f.registeredAt)})
                  </li>
                ))}
              </ul>
            ) : (
              <p className="adm-muted">No FIR submissions recorded.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;

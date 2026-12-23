import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import {
  ArrowLeft,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Edit3,
  FileText,
  KeyRound,
  LogOut,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
  SunMoon,
  User,
  UserCheck,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { API_BASE } from "../config/api";
import "./ProfileDashboard.css";

const QUIZ_STORAGE_KEY = "svpnpa_case1_soc_quiz_v1";
const FIR_STORAGE_KEY = "svpnpa_submitted_firs";

function getInitials(fullName = "") {
  const parts = String(fullName).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "OF";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatDate(dateInput) {
  if (!dateInput) return "N/A";
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return "N/A";
  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function readLocalActivity() {
  let quizProgress = null;
  let localFirs = [];

  try {
    const rawQuiz = localStorage.getItem(QUIZ_STORAGE_KEY);
    if (rawQuiz) {
      const parsed = JSON.parse(rawQuiz);
      if (parsed && typeof parsed === "object") {
        const visitedCount = Array.isArray(parsed.visitedQuestions)
          ? parsed.visitedQuestions.length
          : 0;
        const annotationsCount = Array.isArray(parsed.tourAnnotations)
          ? parsed.tourAnnotations.length
          : Array.isArray(parsed.q1Annotations)
            ? parsed.q1Annotations.length
            : 0;
        const evaluatedCount = parsed.evaluations
          ? Object.keys(parsed.evaluations).length
          : 0;

        quizProgress = {
          currentIdx: (parsed.currentIdx ?? 0) + 1,
          visitedCount,
          evaluatedCount,
          annotationsCount,
          submittedAll: Boolean(parsed.submittedAll),
          elapsedSeconds: Number(parsed.elapsedSeconds) || 0,
        };
      }
    }
  } catch {
    // Ignore localStorage parsing issues cleanly
  }

  try {
    const rawFirs = localStorage.getItem(FIR_STORAGE_KEY);
    if (rawFirs) {
      const parsed = JSON.parse(rawFirs);
      if (Array.isArray(parsed)) {
        localFirs = parsed;
      }
    }
  } catch {
    // Ignore localStorage parsing issues cleanly
  }

  return { quizProgress, localFirs };
}

function ProfileDashboard({
  user,
  token,
  dark = false,
  onToggleDark,
  onBackHome,
  onOpenMurder,
  onOpenQuiz,
  onOpenFIRs,
  onUserUpdated,
  onLogout,
  onUnauthorized,
}) {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(token));
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Edit profile form state
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || "",
    designation: user?.designation || "",
    mobileNumber: user?.mobileNumber || "",
    gender: user?.gender || "Male",
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState({ type: "", message: "" });

  // Change password form state
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState({
    type: "",
    message: "",
  });

  const localActivity = useMemo(() => readLocalActivity(), []);

  const syncProfileForm = useCallback((account) => {
    if (!account) return;
    setProfileForm({
      fullName: account.fullName || "",
      designation: account.designation || "",
      mobileNumber: account.mobileNumber || "",
      gender: account.gender || "Male",
    });
  }, []);

  const onUserUpdatedRef = useRef(onUserUpdated);
  const onUnauthorizedRef = useRef(onUnauthorized);

  useEffect(() => {
    onUserUpdatedRef.current = onUserUpdated;
    onUnauthorizedRef.current = onUnauthorized;
  }, [onUserUpdated, onUnauthorized]);

  const applyDashboardResponse = useCallback(
    (resData) => {
      if (!resData?.success) return;
      setDashboard(resData);
      if (resData.user) {
        syncProfileForm(resData.user);
        onUserUpdatedRef.current?.(resData.user);
      }
    },
    [syncProfileForm]
  );

  useEffect(() => {
    if (!token) return undefined;
    let cancelled = false;

    axios
      .get(`${API_BASE}/users/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      })
      .then((res) => {
        if (!cancelled) {
          applyDashboardResponse(res.data);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.response?.status === 401) {
          onUnauthorizedRef.current?.();
          return;
        }
        setError(
          err.response?.data?.message ||
            "Unable to load full dashboard data from backend server."
        );
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token, applyDashboardResponse]);

  const handleManualRefresh = () => {
    if (!token) return;
    setRefreshing(true);
    setError("");
    axios
      .get(`${API_BASE}/users/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      })
      .then((res) => applyDashboardResponse(res.data))
      .catch((err) => {
        if (err.response?.status === 401) {
          onUnauthorizedRef.current?.();
          return;
        }
        setError(
          err.response?.data?.message ||
            "Unable to load full dashboard data from backend server."
        );
      })
      .finally(() => setRefreshing(false));
  };

  const activeUser = dashboard?.user || user || {};
  const stats = dashboard?.stats || {
    totalAttempts: 0,
    passedAttempts: 0,
    passRate: 0,
    averagePercentage: 0,
    bestPercentage: 0,
    latestPercentage: null,
    latestStatus: "Not Attempted",
    totalFirs: 0,
  };
  const results = useMemo(() => dashboard?.results || [], [dashboard]);
  const history = useMemo(() => dashboard?.history || [], [dashboard]);

  // Combine MongoDB FIR submissions with any local browser FIRs (deduplicated by firNumber)
  const combinedFirs = useMemo(() => {
    const dbFirs = dashboard?.firs || [];
    const seenNumbers = new Set(dbFirs.map((f) => f.firNumber));
    const merged = dbFirs.map((item) => ({ ...item, source: "MongoDB" }));

    for (const localItem of localActivity.localFirs) {
      const firNo = localItem.firNumber || localItem.id;
      if (firNo && !seenNumbers.has(firNo)) {
        seenNumbers.add(firNo);
        merged.push({
          firNumber: firNo,
          policeStation: localItem.policeStation || "",
          district: localItem.district || "",
          complainantName: localItem.complainantName || "",
          incidentType: localItem.incidentType || "FIR Submission",
          quizScore: localItem.quizScore || "Verified",
          status: localItem.status || "Registered",
          registeredAt: localItem.registeredAt,
          source: "Local Session",
        });
      }
    }
    return merged;
  }, [dashboard, localActivity.localFirs]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileFeedback({ type: "", message: "" });

    if (profileForm.fullName.trim().length < 2) {
      setProfileFeedback({
        type: "error",
        message: "Full Name must be at least 2 characters.",
      });
      return;
    }
    if (!profileForm.designation.trim()) {
      setProfileFeedback({
        type: "error",
        message: "Designation is required.",
      });
      return;
    }
    if (!/^[0-9+\-\s]{10,15}$/.test(profileForm.mobileNumber.trim())) {
      setProfileFeedback({
        type: "error",
        message: "Enter a valid 10 to 15 digit Mobile Number.",
      });
      return;
    }

    setProfileSaving(true);
    try {
      const res = await axios.put(
        `${API_BASE}/users/profile`,
        {
          fullName: profileForm.fullName.trim(),
          designation: profileForm.designation.trim(),
          mobileNumber: profileForm.mobileNumber.trim(),
          gender: profileForm.gender,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );

      if (res.data?.success && res.data?.user) {
        setDashboard((prev) => (prev ? { ...prev, user: res.data.user } : prev));
        onUserUpdated?.(res.data.user);
        setEditingProfile(false);
        setProfileFeedback({
          type: "success",
          message: "Profile updated and saved in MongoDB.",
        });
      }
    } catch (err) {
      setProfileFeedback({
        type: "error",
        message:
          err.response?.data?.message || "Failed to update officer profile.",
      });
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    setPasswordFeedback({ type: "", message: "" });

    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      setPasswordFeedback({
        type: "error",
        message: "Enter both current and new password.",
      });
      return;
    }
    if (passwordForm.newPassword.length < 8) {
      setPasswordFeedback({
        type: "error",
        message: "New password must be at least 8 characters.",
      });
      return;
    }
    if (
      !/[a-z]/.test(passwordForm.newPassword) ||
      !/[A-Z]/.test(passwordForm.newPassword) ||
      !/[0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(passwordForm.newPassword)
    ) {
      setPasswordFeedback({
        type: "error",
        message:
          "Password must include uppercase, lowercase, and a number or symbol.",
      });
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordFeedback({
        type: "error",
        message: "New password and confirmation do not match.",
      });
      return;
    }

    setPasswordSaving(true);
    try {
      const res = await axios.put(
        `${API_BASE}/users/password`,
        {
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );

      if (res.data?.success) {
        onUserUpdated?.(res.data.user, res.data.token);
        setPasswordForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
        setShowPasswordForm(false);
        setPasswordFeedback({
          type: "success",
          message: "Password changed successfully.",
        });
      }
    } catch (err) {
      setPasswordFeedback({
        type: "error",
        message:
          err.response?.data?.message || "Failed to change password.",
      });
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleLogoutAllDevices = async () => {
    setPasswordFeedback({ type: "", message: "" });
    try {
      await axios.post(
        `${API_BASE}/auth/logout-all`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );
      onLogout?.();
    } catch (err) {
      setPasswordFeedback({
        type: "error",
        message:
          err.response?.data?.message || "Unable to revoke active sessions.",
      });
    }
  };

  return (
    <div className={`dash-page ${dark ? "dark-mode" : ""}`}>
      <header className="dash-topbar">
        <div className="dash-topbar-inner">
          <div className="dash-topbar-left">
            <button
              type="button"
              className="dash-nav-btn"
              onClick={onBackHome}
            >
              <ArrowLeft size={16} />
              <span>Home</span>
            </button>
            <button
              type="button"
              className="dash-nav-btn dash-nav-primary"
              onClick={onOpenMurder}
            >
              <BookOpen size={16} />
              <span>Murder Module</span>
            </button>
          </div>

          <div className="dash-brand">
            <img src="/emblem.svg" alt="Emblem" />
            <span>SVPNPA Officer Dashboard</span>
          </div>

          <div className="dash-topbar-right">
            <button
              type="button"
              className="dash-icon-btn"
              onClick={handleManualRefresh}
              disabled={refreshing}
              title="Refresh dashboard data"
              aria-label="Refresh dashboard data"
            >
              <RefreshCw size={17} className={refreshing ? "spin-icon" : ""} />
            </button>

            {onToggleDark && (
              <button
                type="button"
                className="dash-icon-btn"
                onClick={onToggleDark}
                title="Toggle Dark Mode"
                aria-label="Toggle Dark Mode"
              >
                <SunMoon size={17} />
              </button>
            )}

            <button
              type="button"
              className="dash-logout-btn"
              onClick={onLogout}
            >
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="dash-container">
        {error && (
          <div className="dash-alert dash-alert-error" role="alert">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* HERO PROFILE SUMMARY */}
        <section className="dash-hero-card">
          <div className="dash-hero-identity">
            <div className="dash-avatar" aria-hidden="true">
              {getInitials(activeUser.fullName)}
            </div>
            <div>
              <div className="dash-role-row">
                <span className="dash-role-pill">
                  <ShieldCheck size={14} />
                  <span>
                    {activeUser.role === "admin"
                      ? "Academy Admin"
                      : "Registered Officer"}
                  </span>
                </span>
                <span className="dash-member-since">
                  Joined {formatDate(activeUser.createdAt)}
                </span>
              </div>
              <h1>{activeUser.fullName || "Officer Account"}</h1>
              <p className="dash-designation">
                {activeUser.designation || "Police Investigation Trainee"} •{" "}
                {activeUser.email}
              </p>
            </div>
          </div>

          <div className="dash-hero-actions">
            <button
              type="button"
              className="dash-action-btn"
              onClick={onOpenQuiz}
            >
              <ClipboardCheck size={16} />
              <span>
                {localActivity.quizProgress && !localActivity.quizProgress.submittedAll
                  ? "Resume SOC Quiz"
                  : "Open SOC Quiz"}
              </span>
            </button>
            <button
              type="button"
              className="dash-action-btn dash-action-secondary"
              onClick={onOpenFIRs}
            >
              <FileText size={16} />
              <span>View FIR Repository</span>
            </button>
          </div>
        </section>

        {/* KPI OVERVIEW */}
        <section className="dash-kpi-grid" aria-label="Performance metrics">
          <article className="dash-kpi-card">
            <div className="dash-kpi-icon kpi-navy">
              <ClipboardCheck size={22} />
            </div>
            <div>
              <span className="dash-kpi-label">Assessments Completed</span>
              <strong className="dash-kpi-value">{stats.totalAttempts}</strong>
              <p className="dash-kpi-sub">
                {stats.passedAttempts} passed ({stats.passRate}% pass rate)
              </p>
            </div>
          </article>

          <article className="dash-kpi-card">
            <div className="dash-kpi-icon kpi-gold">
              <Award size={22} />
            </div>
            <div>
              <span className="dash-kpi-label">Average / Best Score</span>
              <strong className="dash-kpi-value">
                {stats.averagePercentage}%
              </strong>
              <p className="dash-kpi-sub">
                Best: {stats.bestPercentage}% • Latest: {stats.latestStatus}
              </p>
            </div>
          </article>

          <article className="dash-kpi-card">
            <div className="dash-kpi-icon kpi-green">
              <MapPin size={22} />
            </div>
            <div>
              <span className="dash-kpi-label">Active Case 1 Progress</span>
              <strong className="dash-kpi-value">
                {localActivity.quizProgress
                  ? localActivity.quizProgress.submittedAll
                    ? "Completed"
                    : `${localActivity.quizProgress.visitedCount}/16`
                  : "Not Started"}
              </strong>
              <p className="dash-kpi-sub">
                {localActivity.quizProgress
                  ? `${localActivity.quizProgress.evaluatedCount} checked • ${localActivity.quizProgress.annotationsCount} scene notes`
                  : "Open Murder SOC Quiz to begin"}
              </p>
            </div>
          </article>

          <article className="dash-kpi-card">
            <div className="dash-kpi-icon kpi-purple">
              <FileText size={22} />
            </div>
            <div>
              <span className="dash-kpi-label">FIR Submissions</span>
              <strong className="dash-kpi-value">{combinedFirs.length}</strong>
              <p className="dash-kpi-sub">
                {stats.totalFirs} synced in MongoDB
              </p>
            </div>
          </article>
        </section>

        {/* PROFILE DETAILS + SECURITY SETTINGS */}
        <section className="dash-two-col">
          <div className="dash-card">
            <div className="dash-card-header">
              <div>
                <h2>Account Profile Information</h2>
                <p>Officer details stored in MongoDB Atlas (quizDB)</p>
              </div>
              <button
                type="button"
                className="dash-outline-btn"
                onClick={() => {
                  setEditingProfile((prev) => !prev);
                  setProfileFeedback({ type: "", message: "" });
                  syncProfileForm(activeUser);
                }}
              >
                <Edit3 size={15} />
                <span>{editingProfile ? "Cancel" : "Edit Profile"}</span>
              </button>
            </div>

            {profileFeedback.message && (
              <div
                className={`dash-inline-alert ${
                  profileFeedback.type === "error"
                    ? "dash-alert-error"
                    : "dash-alert-success"
                }`}
              >
                {profileFeedback.type === "error" ? (
                  <AlertCircle size={16} />
                ) : (
                  <CheckCircle2 size={16} />
                )}
                <span>{profileFeedback.message}</span>
              </div>
            )}

            {editingProfile ? (
              <form className="dash-form" onSubmit={handleProfileSave}>
                <div className="dash-form-grid">
                  <div className="dash-field">
                    <label htmlFor="prof-fullName">Full Name</label>
                    <input
                      id="prof-fullName"
                      type="text"
                      value={profileForm.fullName}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, fullName: e.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="dash-field">
                    <label htmlFor="prof-designation">Designation</label>
                    <input
                      id="prof-designation"
                      type="text"
                      value={profileForm.designation}
                      onChange={(e) =>
                        setProfileForm((p) => ({
                          ...p,
                          designation: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                  <div className="dash-field">
                    <label htmlFor="prof-mobile">Mobile Number</label>
                    <input
                      id="prof-mobile"
                      type="tel"
                      value={profileForm.mobileNumber}
                      onChange={(e) =>
                        setProfileForm((p) => ({
                          ...p,
                          mobileNumber: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                  <div className="dash-field">
                    <label htmlFor="prof-gender">Gender</label>
                    <select
                      id="prof-gender"
                      value={profileForm.gender}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, gender: e.target.value }))
                      }
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
                <button
                  type="submit"
                  className="dash-save-btn"
                  disabled={profileSaving}
                >
                  {profileSaving ? "Saving Changes..." : "Save Profile Changes"}
                </button>
              </form>
            ) : (
              <dl className="dash-detail-list">
                <div className="dash-detail-item">
                  <dt>
                    <User size={15} /> Full Name
                  </dt>
                  <dd>{activeUser.fullName || "—"}</dd>
                </div>
                <div className="dash-detail-item">
                  <dt>
                    <Briefcase size={15} /> Designation
                  </dt>
                  <dd>{activeUser.designation || "—"}</dd>
                </div>
                <div className="dash-detail-item">
                  <dt>
                    <Mail size={15} /> Email ID
                  </dt>
                  <dd>{activeUser.email || "—"}</dd>
                </div>
                <div className="dash-detail-item">
                  <dt>
                    <Phone size={15} /> Mobile Number
                  </dt>
                  <dd>{activeUser.mobileNumber || "—"}</dd>
                </div>
                <div className="dash-detail-item">
                  <dt>
                    <UserCheck size={15} /> Gender
                  </dt>
                  <dd>{activeUser.gender || "—"}</dd>
                </div>
                <div className="dash-detail-item">
                  <dt>
                    <ShieldCheck size={15} /> Role & ID
                  </dt>
                  <dd>
                    {activeUser.role || "user"} •{" "}
                    <span className="dash-mono">{activeUser.id || "—"}</span>
                  </dd>
                </div>
              </dl>
            )}
          </div>

          {/* PASSWORD & SESSION SECURITY */}
          <div className="dash-card">
            <div className="dash-card-header">
              <div>
                <h2>Account Security & Session</h2>
                <p>JWT authentication and password management</p>
              </div>
              <button
                type="button"
                className="dash-outline-btn"
                onClick={() => {
                  setShowPasswordForm((prev) => !prev);
                  setPasswordFeedback({ type: "", message: "" });
                }}
              >
                <KeyRound size={15} />
                <span>
                  {showPasswordForm ? "Cancel" : "Change Password"}
                </span>
              </button>
            </div>

            {passwordFeedback.message && (
              <div
                className={`dash-inline-alert ${
                  passwordFeedback.type === "error"
                    ? "dash-alert-error"
                    : "dash-alert-success"
                }`}
              >
                {passwordFeedback.type === "error" ? (
                  <AlertCircle size={16} />
                ) : (
                  <CheckCircle2 size={16} />
                )}
                <span>{passwordFeedback.message}</span>
              </div>
            )}

            {showPasswordForm ? (
              <form className="dash-form" onSubmit={handlePasswordSave}>
                <div className="dash-field">
                  <label htmlFor="sec-curr">Current Password</label>
                  <input
                    id="sec-curr"
                    type="password"
                    value={passwordForm.currentPassword}
                    onChange={(e) =>
                      setPasswordForm((p) => ({
                        ...p,
                        currentPassword: e.target.value,
                      }))
                    }
                    required
                  />
                </div>
                <div className="dash-form-grid">
                  <div className="dash-field">
                    <label htmlFor="sec-new">New Password</label>
                    <input
                      id="sec-new"
                      type="password"
                      value={passwordForm.newPassword}
                      onChange={(e) =>
                        setPasswordForm((p) => ({
                          ...p,
                          newPassword: e.target.value,
                        }))
                      }
                      placeholder="Min 8 chars (A-Z, a-z, 0-9 / symbol)"
                      required
                    />
                  </div>
                  <div className="dash-field">
                    <label htmlFor="sec-confirm">Confirm New Password</label>
                    <input
                      id="sec-confirm"
                      type="password"
                      value={passwordForm.confirmPassword}
                      onChange={(e) =>
                        setPasswordForm((p) => ({
                          ...p,
                          confirmPassword: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="dash-save-btn"
                  disabled={passwordSaving}
                >
                  {passwordSaving ? "Updating Password..." : "Update Password"}
                </button>
              </form>
            ) : (
              <div className="dash-security-summary">
                <div className="dash-sec-row">
                  <span>Authentication Status</span>
                  <strong className="dash-badge-pass">Verified JWT Session</strong>
                </div>
                <div className="dash-sec-row">
                  <span>Password Encryption</span>
                  <strong>bcrypt (12 rounds)</strong>
                </div>
                <div className="dash-sec-row">
                  <span>Account Created</span>
                  <strong>{formatDate(activeUser.createdAt)}</strong>
                </div>
                <div className="dash-sec-row">
                  <span>Active Quiz Draft</span>
                  <strong>
                    {localActivity.quizProgress
                      ? `Question ${localActivity.quizProgress.currentIdx}/16`
                      : "None"}
                  </strong>
                </div>
                <button
                  type="button"
                  className="dash-outline-btn"
                  onClick={handleLogoutAllDevices}
                  style={{ marginTop: 10 }}
                >
                  <LogOut size={15} />
                  <span>Sign Out All Devices</span>
                </button>
              </div>
            )}
          </div>
        </section>

        {/* ASSESSMENT RESULTS & HISTORY */}
        <section className="dash-card">
          <div className="dash-card-header">
            <div>
              <h2>Assessment Results & Attempt History</h2>
              <p>
                Completed case study evaluations automatically recorded in MongoDB
              </p>
            </div>
            <button
              type="button"
              className="dash-outline-btn"
              onClick={onOpenQuiz}
            >
              <ClipboardCheck size={15} />
              <span>Start / Open Quiz</span>
            </button>
          </div>

          {loading ? (
            <p className="dash-empty">Loading assessment records...</p>
          ) : results.length === 0 ? (
            <div className="dash-empty-box">
              <ClipboardCheck size={28} />
              <h3>No Completed Assessments Yet</h3>
              <p>
                Complete the Murder Investigation SOC Quiz and your score, pass
                status, and attempt history will appear here automatically.
              </p>
              <button
                type="button"
                className="dash-save-btn"
                onClick={onOpenQuiz}
              >
                Open Murder Case 1 Quiz
              </button>
            </div>
          ) : (
            <div className="dash-table-wrap">
              <table className="dash-table">
                <thead>
                  <tr>
                    <th>Assessment</th>
                    <th>Score</th>
                    <th>Percentage</th>
                    <th>Stages</th>
                    <th>Status</th>
                    <th>Submitted At</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((item) => (
                    <tr key={item._id}>
                      <td>
                        <strong>{item.assessmentName}</strong>
                      </td>
                      <td>
                        {item.obtainedMarks} / {item.totalMarks}
                      </td>
                      <td>
                        <strong>{item.percentage}%</strong>
                      </td>
                      <td>
                        {item.stagesPassed}/{item.totalStages}
                      </td>
                      <td>
                        <span
                          className={`dash-status-pill ${
                            item.passed ? "pill-pass" : "pill-review"
                          }`}
                        >
                          {item.passed ? (
                            <CheckCircle2 size={13} />
                          ) : (
                            <XCircle size={13} />
                          )}
                          <span>{item.passed ? "Passed" : "Needs Review"}</span>
                        </span>
                      </td>
                      <td>
                        <span className="dash-date-cell">
                          <Clock size={13} />
                          <span>{formatDate(item.submittedAt)}</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {history.length > 0 && (
            <div className="dash-history-strip">
              <span>Recent Attempt Timeline:</span>
              <div className="dash-history-pills">
                {history.slice(0, 6).map((h) => (
                  <span key={h._id} className="dash-history-chip">
                    {h.percentage}% ({h.status}) • {formatDate(h.attemptDate)}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* FIR RECORDS */}
        <section className="dash-card">
          <div className="dash-card-header">
            <div>
              <h2>Submitted FIR Records</h2>
              <p>First Information Reports associated with your training account</p>
            </div>
            <button
              type="button"
              className="dash-outline-btn"
              onClick={onOpenFIRs}
            >
              <FileText size={15} />
              <span>Open FIR Repository</span>
            </button>
          </div>

          {combinedFirs.length === 0 ? (
            <div className="dash-empty-box">
              <FileText size={28} />
              <h3>No FIR Submissions Recorded</h3>
              <p>
                Submit a training FIR after your case assessment to see your FIR
                certificate number and status here.
              </p>
            </div>
          ) : (
            <div className="dash-table-wrap">
              <table className="dash-table">
                <thead>
                  <tr>
                    <th>FIR Number</th>
                    <th>Police Station / District</th>
                    <th>Complainant</th>
                    <th>Quiz Score</th>
                    <th>Source</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {combinedFirs.map((fir) => (
                    <tr key={fir._id || fir.firNumber}>
                      <td>
                        <strong className="dash-mono">{fir.firNumber}</strong>
                      </td>
                      <td>
                        {[fir.policeStation, fir.district]
                          .filter(Boolean)
                          .join(", ") || "—"}
                      </td>
                      <td>{fir.complainantName || "—"}</td>
                      <td>{fir.quizScore || "Verified"}</td>
                      <td>
                        <span className="dash-source-tag">{fir.source}</span>
                      </td>
                      <td>{formatDate(fir.registeredAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default ProfileDashboard;

import { useState } from "react";
import axios from "axios";
import {
  ArrowLeft,
  ShieldAlert,
  UserCheck,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  AlertCircle,
  SunMoon,
  CheckCircle2,
  Users,
  Video,
  ClipboardCheck,
} from "lucide-react";
import { API_BASE } from "../config/api";
import "./AdminLoginPage.css";

function AdminLoginPage({
  onSuccess,
  onBack,
  onSwitchToOfficerAuth,
  dark = false,
  onToggleDark,
}) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError("Please enter your Admin User ID or Email ID.");
      return;
    }
    if (!password) {
      setError("Please enter your Admin password.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await axios.post(
        `${API_BASE}/admin/login`,
        {
          identifier: identifier.trim(),
          password,
        },
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );

      if (
        response.data?.success &&
        response.data?.token &&
        response.data?.user?.role === "admin"
      ) {
        onSuccess?.({
          user: response.data.user,
          token: response.data.token,
        });
      } else {
        setError("Admin privileges required to access this portal.");
      }
    } catch (err) {
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (!err.response) {
        setError(
          `Unable to reach authentication server (${API_BASE}). Ensure the backend server is running.`
        );
      } else {
        setError("Admin login failed. Please verify your credentials.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`admin-login-page ${dark ? "dark-mode" : ""}`}>
      <header className="admin-login-topbar">
        <div className="admin-login-topbar-inner">
          <button type="button" className="admin-login-back" onClick={onBack}>
            <ArrowLeft size={16} />
            <span>Back to Portal</span>
          </button>

          <div className="admin-login-brand">
            <img src="/emblem.svg" alt="Emblem" />
            <span>SVPNPA Administrative Command</span>
          </div>

          {onToggleDark ? (
            <button
              type="button"
              className="admin-login-theme"
              onClick={onToggleDark}
              aria-label="Toggle Dark Mode"
              title="Toggle Dark Mode"
            >
              <SunMoon size={18} />
            </button>
          ) : (
            <div aria-hidden="true" />
          )}
        </div>
      </header>

      <main className="admin-login-main">
        <div className="admin-login-card">
          <aside className="admin-login-aside">
            <div>
              <div className="admin-command-badge">
                <ShieldAlert size={15} />
                <span>RESTRICTED ADMIN PORTAL</span>
              </div>

              <div className="admin-aside-brand">
                <img src="/svpnpaLogo.svg" alt="SVPNPA Crest" />
                <div>
                  <p>Sardar Vallabhbhai Patel</p>
                  <strong>National Police Academy</strong>
                </div>
              </div>

              <h1>Academy Control Center Login</h1>
              <p className="admin-aside-desc">
                Dedicated administrative access to manage training videos,
                investigation quizzes, officer accounts, and portal assessments.
              </p>
            </div>

            <ul className="admin-capabilities">
              <li>
                <Video size={17} />
                <span>Manage & preview Case Study Training Videos</span>
              </li>
              <li>
                <ClipboardCheck size={17} />
                <span>Create/edit Quizzes & audit all Officer Scores</span>
              </li>
              <li>
                <Users size={17} />
                <span>Access & manage registered Officer Accounts & Roles</span>
              </li>
              <li>
                <CheckCircle2 size={17} />
                <span>Role-enforced JWT authentication (Admin only)</span>
              </li>
            </ul>
          </aside>

          <section className="admin-login-form-wrap" aria-label="Admin login">
            <div className="admin-form-heading">
              <h2>Administrator Sign In</h2>
              <p>
                Use your designated <strong>Admin User ID</strong> (or Admin
                Email) and password. Standard trainee accounts cannot sign in
                here.
              </p>
            </div>

            {error && (
              <div className="admin-login-alert" role="alert">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <form className="admin-login-form" onSubmit={handleSubmit} noValidate>
              <div className="admin-login-field">
                <label htmlFor="admin-identifier">Admin User ID / Email</label>
                <div className="admin-input-box">
                  <UserCheck size={17} className="admin-input-icon" />
                  <input
                    id="admin-identifier"
                    type="text"
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      if (error) setError("");
                    }}
                    placeholder="admin or admin@svpnpa.gov.in"
                    autoComplete="username"
                    required
                  />
                </div>
              </div>

              <div className="admin-login-field">
                <label htmlFor="admin-password">Admin Password</label>
                <div className="admin-input-box">
                  <Lock size={17} className="admin-input-icon" />
                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError("");
                    }}
                    placeholder="Enter admin password"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="admin-eye-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="admin-login-submit"
                disabled={loading}
              >
                <LogIn size={18} />
                <span>
                  {loading ? "Verifying Admin Access..." : "Sign In to Admin Dashboard"}
                </span>
              </button>
            </form>

            {onSwitchToOfficerAuth && (
              <p className="admin-switch-footer">
                Trainee or Investigating Officer?{" "}
                <button
                  type="button"
                  className="admin-switch-link"
                  onClick={onSwitchToOfficerAuth}
                >
                  Open Officer Login / Sign Up
                </button>
              </p>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default AdminLoginPage;

import { useState } from "react";
import axios from "axios";
import {
  ArrowLeft,
  ShieldCheck,
  Mail,
  Lock,
  User,
  Briefcase,
  Phone,
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  AlertCircle,
  SunMoon,
  CheckCircle2,
} from "lucide-react";
import { API_BASE } from "../config/api";
import "./AuthPage.css";

const INITIAL_SIGNUP = {
  fullName: "",
  designation: "",
  mobileNumber: "",
  email: "",
  gender: "",
  password: "",
};

const INITIAL_LOGIN = {
  email: "",
  password: "",
};

function AuthPage({
  initialMode = "login",
  redirectLabel = "Murder Investigation Module",
  onSuccess,
  onBack,
  onOpenAdminLogin,
  dark = false,
  onToggleDark,
}) {
  const [mode, setMode] = useState(
    initialMode === "signup" ? "signup" : "login"
  );
  const [loginForm, setLoginForm] = useState(INITIAL_LOGIN);
  const [signupForm, setSignupForm] = useState(INITIAL_SIGNUP);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setStatusMessage("");
    setShowPassword(false);
  };

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const handleSignupChange = (e) => {
    const { name, value } = e.target;
    setSignupForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const validateLogin = () => {
    const email = loginForm.email.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return "Please enter a valid Email ID.";
    }
    if (!loginForm.password) {
      return "Please enter your password.";
    }
    return "";
  };

  const validateSignup = () => {
    if (signupForm.fullName.trim().length < 2) {
      return "Full Name must be at least 2 characters.";
    }
    if (!signupForm.designation.trim()) {
      return "Designation is required.";
    }
    if (!/^[0-9+\-\s]{10,15}$/.test(signupForm.mobileNumber.trim())) {
      return "Please enter a valid 10 to 15 digit Mobile Number.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signupForm.email.trim())) {
      return "Please enter a valid Email ID.";
    }
    if (!["Male", "Female", "Other"].includes(signupForm.gender)) {
      return "Please select Gender (Male, Female, or Other).";
    }
    const pwd = signupForm.password;
    if (pwd.length < 8) {
      return "Password must be at least 8 characters long.";
    }
    if (!/[a-z]/.test(pwd) || !/[A-Z]/.test(pwd)) {
      return "Password must include both uppercase and lowercase letters.";
    }
    if (!/[0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(pwd)) {
      return "Password must include at least one number or special character.";
    }
    return "";
  };

  const extractErrorMessage = (err) => {
    if (err.response?.data?.message) {
      return err.response.data.message;
    }
    if (!err.response) {
      return "Unable to reach authentication server. Please check your connection and try again.";
    }
    return "Authentication request failed. Please try again.";
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const validationError = validateLogin();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError("");
    setStatusMessage("");

    try {
      const response = await axios.post(
        `${API_BASE}/auth/login`,
        {
          email: loginForm.email.trim().toLowerCase(),
          password: loginForm.password,
        },
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );

      if (response.data?.success && response.data?.token && response.data?.user) {
        onSuccess?.({
          user: response.data.user,
          token: response.data.token,
        });
      } else {
        setError("Unexpected response from server.");
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    const validationError = validateSignup();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError("");
    setStatusMessage("");

    try {
      const response = await axios.post(
        `${API_BASE}/auth/register`,
        {
          fullName: signupForm.fullName.trim(),
          designation: signupForm.designation.trim(),
          mobileNumber: signupForm.mobileNumber.trim(),
          email: signupForm.email.trim().toLowerCase(),
          gender: signupForm.gender,
          password: signupForm.password,
        },
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );

      if (response.data?.success && response.data?.token && response.data?.user) {
        setStatusMessage("Account created successfully. Opening module...");
        onSuccess?.({
          user: response.data.user,
          token: response.data.token,
        });
      } else {
        setError("Unexpected response from server.");
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`auth-page ${dark ? "dark-mode" : ""}`}>
      <header className="auth-topbar">
        <div className="auth-topbar-inner">
          <button
            type="button"
            className="auth-back-btn"
            onClick={onBack}
          >
            <ArrowLeft size={16} />
            <span>Back to Home</span>
          </button>

          <div className="auth-topbar-brand">
            <img
              src="/emblem.svg"
              alt="Government Emblem"
              className="auth-mini-emblem"
            />
            <span>SVPNPA Officer Training Portal</span>
          </div>

          {onToggleDark ? (
            <button
              type="button"
              className="auth-theme-btn"
              onClick={onToggleDark}
              title="Toggle Dark Mode"
              aria-label="Toggle Dark Mode"
            >
              <SunMoon size={18} />
            </button>
          ) : (
            <div aria-hidden="true" />
          )}
        </div>
      </header>

      <main className="auth-main">
        <div className="auth-shell">
          <aside className="auth-hero-panel">
            <div className="auth-hero-top">
              <div className="auth-academy-row">
                <img
                  src="/svpnpaLogo.svg"
                  alt="SVPNPA Crest"
                  className="auth-crest"
                />
                <div>
                  <p className="auth-academy-kicker">
                    Sardar Vallabhbhai Patel
                  </p>
                  <p className="auth-academy-title">
                    National Police Academy
                  </p>
                </div>
              </div>

              <div className="auth-module-pill">
                <ShieldCheck size={15} />
                <span>Restricted Investigation Access</span>
              </div>

              <h1>
                {mode === "login"
                  ? "Officer Sign In Required"
                  : "Officer Portal Registration"}
              </h1>

              <p className="auth-hero-subtitle">
                Authenticate with your academy account to open{" "}
                <strong>{redirectLabel}</strong>, investigate scene materials,
                and submit assessments.
              </p>
            </div>

            <ul className="auth-benefits">
              <li>
                <CheckCircle2 size={18} />
                <span>
                  Direct access to the Murder Investigation case study and 3D scene tour
                </span>
              </li>
              <li>
                <CheckCircle2 size={18} />
                <span>
                  Encrypted credentials and JWT session protection per officer account
                </span>
              </li>
              <li>
                <CheckCircle2 size={18} />
                <span>
                  Personal investigation assessment history linked to your profile
                </span>
              </li>
            </ul>

            <div className="auth-hero-footer">
              <span>Case Access Target: {redirectLabel}</span>
            </div>
          </aside>

          <section className="auth-form-panel" aria-label="Authentication form">
            <div className="auth-tabs" role="tablist" aria-label="Auth mode">
              <button
                type="button"
                role="tab"
                aria-selected={mode === "login"}
                className={`auth-tab ${mode === "login" ? "active" : ""}`}
                onClick={() => switchMode("login")}
              >
                <LogIn size={16} />
                <span>Login</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "signup"}
                className={`auth-tab ${mode === "signup" ? "active" : ""}`}
                onClick={() => switchMode("signup")}
              >
                <UserPlus size={16} />
                <span>Sign Up</span>
              </button>
            </div>

            <div className="auth-form-header">
              <h2>
                {mode === "login"
                  ? "Welcome Back, Officer"
                  : "Create Trainee / Officer Account"}
              </h2>
              <p>
                {mode === "login"
                  ? "Sign in with your registered Email ID and password to continue."
                  : "Fill in your official details to register and open the investigation module."}
              </p>
            </div>

            {error && (
              <div className="auth-alert auth-alert-error" role="alert">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            {statusMessage && (
              <div className="auth-alert auth-alert-success" role="status">
                <CheckCircle2 size={18} />
                <span>{statusMessage}</span>
              </div>
            )}

            {mode === "login" ? (
              <form className="auth-form" onSubmit={handleLoginSubmit} noValidate>
                <div className="auth-field">
                  <label htmlFor="login-email">Email ID</label>
                  <div className="auth-input-wrap">
                    <Mail size={17} className="auth-input-icon" />
                    <input
                      id="login-email"
                      type="email"
                      name="email"
                      value={loginForm.email}
                      onChange={handleLoginChange}
                      placeholder="officer@svpnpa.gov.in"
                      autoComplete="email"
                      required
                    />
                  </div>
                </div>

                <div className="auth-field">
                  <label htmlFor="login-password">Password</label>
                  <div className="auth-input-wrap">
                    <Lock size={17} className="auth-input-icon" />
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={loginForm.password}
                      onChange={handleLoginChange}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      required
                    />
                    <button
                      type="button"
                      className="auth-eye-btn"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="auth-submit-btn"
                  disabled={loading}
                >
                  <LogIn size={18} />
                  <span>{loading ? "Signing In..." : "Login & Open Case Study"}</span>
                </button>

                <p className="auth-switch-hint">
                  New to the portal?{" "}
                  <button
                    type="button"
                    className="auth-inline-link"
                    onClick={() => switchMode("signup")}
                  >
                    Create an account (Sign Up)
                  </button>
                </p>
              </form>
            ) : (
              <form className="auth-form" onSubmit={handleSignupSubmit} noValidate>
                <div className="auth-grid">
                  <div className="auth-field">
                    <label htmlFor="signup-fullName">Full Name</label>
                    <div className="auth-input-wrap">
                      <User size={17} className="auth-input-icon" />
                      <input
                        id="signup-fullName"
                        type="text"
                        name="fullName"
                        value={signupForm.fullName}
                        onChange={handleSignupChange}
                        placeholder="e.g. Arjun Verma"
                        autoComplete="name"
                        required
                      />
                    </div>
                  </div>

                  <div className="auth-field">
                    <label htmlFor="signup-designation">Designation</label>
                    <div className="auth-input-wrap">
                      <Briefcase size={17} className="auth-input-icon" />
                      <input
                        id="signup-designation"
                        type="text"
                        name="designation"
                        value={signupForm.designation}
                        onChange={handleSignupChange}
                        placeholder="e.g. Sub-Inspector / IPS Trainee"
                        required
                      />
                    </div>
                  </div>

                  <div className="auth-field">
                    <label htmlFor="signup-mobile">Mobile Number</label>
                    <div className="auth-input-wrap">
                      <Phone size={17} className="auth-input-icon" />
                      <input
                        id="signup-mobile"
                        type="tel"
                        name="mobileNumber"
                        value={signupForm.mobileNumber}
                        onChange={handleSignupChange}
                        placeholder="e.g. 9876543210"
                        autoComplete="tel"
                        required
                      />
                    </div>
                  </div>

                  <div className="auth-field">
                    <label htmlFor="signup-gender">Gender</label>
                    <div className="auth-select-wrap">
                      <select
                        id="signup-gender"
                        name="gender"
                        value={signupForm.gender}
                        onChange={handleSignupChange}
                        required
                      >
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="auth-field">
                  <label htmlFor="signup-email">Email ID</label>
                  <div className="auth-input-wrap">
                    <Mail size={17} className="auth-input-icon" />
                    <input
                      id="signup-email"
                      type="email"
                      name="email"
                      value={signupForm.email}
                      onChange={handleSignupChange}
                      placeholder="officer@svpnpa.gov.in"
                      autoComplete="email"
                      required
                    />
                  </div>
                </div>

                <div className="auth-field">
                  <label htmlFor="signup-password">Password</label>
                  <div className="auth-input-wrap">
                    <Lock size={17} className="auth-input-icon" />
                    <input
                      id="signup-password"
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={signupForm.password}
                      onChange={handleSignupChange}
                      placeholder="Min 8 chars (A-Z, a-z, 0-9 / symbol)"
                      autoComplete="new-password"
                      required
                    />
                    <button
                      type="button"
                      className="auth-eye-btn"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="auth-submit-btn"
                  disabled={loading}
                >
                  <UserPlus size={18} />
                  <span>
                    {loading
                      ? "Creating Account..."
                      : "Sign Up & Open Case Study"}
                  </span>
                </button>

                <p className="auth-switch-hint">
                  Already have an account?{" "}
                  <button
                    type="button"
                    className="auth-inline-link"
                    onClick={() => switchMode("login")}
                  >
                    Sign In (Login)
                  </button>
                </p>
              </form>
            )}

            {onOpenAdminLogin && (
              <p className="auth-switch-hint" style={{ marginTop: "12px" }}>
                Portal Administrator?{" "}
                <button
                  type="button"
                  className="auth-inline-link"
                  onClick={onOpenAdminLogin}
                >
                  Open Separate Admin Login
                </button>
              </p>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default AuthPage;


import axios from "axios";
import { useState } from "react";
import {
  Activity,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  UserRound,
} from "lucide-react";

const API_BASE = "http://127.0.0.1:8000";

export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    if (isSignup && !name.trim()) {
    setMessage("Please enter your full name.");
    return;
    }

    if (!email.trim() || !password) {
      setMessage("Please enter your email and password.");
      return;
    }

    if (isSignup && password.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      return;
    }

    setIsLoading(true);

    
try {
  const endpoint = isSignup ? "signup" : "login";

  const response = await axios.post(
    `${API_BASE}/api/auth/${endpoint}`,
    {
      ...(isSignup && { name: name.trim() }),
      email: email.trim(),
      password: password,
    }
  );

  if (isSignup) {
    setMessage(
      "Account created successfully! Please sign in."
    );

    setIsSignup(false);
    setPassword("");
    setName("");
    

  } else if (response.data.authenticated) {
    onLogin?.(response.data);

  } else {
    setMessage("Login failed. Please check your credentials.");
  }

} catch (error) {
  setMessage(
    error.response?.data?.detail ||
    "Unable to connect to the server. Please try again."
  );

} finally {
  setIsLoading(false);
}

  }

  function toggleAuthMode() {
    setIsSignup((previous) => !previous);
    setMessage("");
    setPassword("");
    setShowPassword(false);
  }

  return (
    <div className="login-page">
      <div className="background-glow glow-one" />
      <div className="background-glow glow-two" />

      <main className="login-layout">

        {/* LEFT BRAND PANEL */}

        <section className="brand-panel">
          <div className="brand-header">
            <img
              src="/images/vyom-logo.png"
              alt="VYOM Logo"
              style={{
                width: "100%",
                maxWidth: "420px",
                height: "auto",
                display: "block",
              }}
            />
          </div>

          <div className="brand-content">
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              IOT-BASED MONITORING PLATFORM
            </div>

            <h2>
              Observe the
              <br />
              environment.
              <br />
              <span>Understand the risks.</span>
            </h2>

            <p className="brand-description">
              A unified platform for environmental monitoring,
              sensor data visualisation, and selected
              hazard-related risk assessment.
            </p>

            <div className="feature-list">
              <div className="feature-item">
                <div className="feature-icon">
                  <Activity size={20} />
                </div>
                <div>
                  <strong>Environmental Monitoring</strong>
                  <p>View readings from multiple sensors</p>
                </div>
              </div>

              <div className="feature-item">
                <div className="feature-icon">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <strong>Risk Assessment</strong>
                  <p>Explore rules and planned ML analysis</p>
                </div>
              </div>
            </div>
          </div>

          <div className="brand-footer">
            <span>VYOM PROJECT</span>
            <span>ENVIRONMENTAL EARLY WARNING SYSTEM</span>
          </div>
        </section>

        {/* RIGHT AUTHENTICATION PANEL */}

        <section className="form-panel">
          <div className="form-top">
            <span className="admin-badge">
              <ShieldCheck size={16} />
              ADMINISTRATOR ACCESS
            </span>

            <span className="prototype-label">
              PROTOTYPE
            </span>
          </div>

          <div className="welcome-block">
            <div className="welcome-icon">
              <LockKeyhole size={25} />
            </div>

            <h2>
              {isSignup ? "Create your account" : "Welcome back"}
            </h2>

            <p>
              {isSignup
                ? "Register a new administrator account for VYOM."
                : "Sign in to access the VYOM monitoring dashboard."}
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            {isSignup && (
  <div className="form-field">
    <label htmlFor="admin-name">
      Full Name
    </label>

    <div className="input-wrapper">
      <UserRound className="input-icon" size={19} />

      <input
        id="admin-name"
        type="text"
        placeholder="Enter your full name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        autoComplete="name"
        minLength={2}
        required
      />
    </div>
  </div>
)}
            <div className="form-field">
              <label htmlFor="admin-email">
                Administrator email
              </label>

              <div className="input-wrapper">
                <Mail className="input-icon" size={19} />

                <input
                  id="admin-email"
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="admin-password">
                Password
              </label>

              <div className="input-wrapper">
                <LockKeyhole className="input-icon" size={19} />

                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  placeholder={
                    isSignup
                      ? "Create a password (minimum 8 characters)"
                      : "Enter your password"
                  }
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete={
                    isSignup ? "new-password" : "current-password"
                  }
                  minLength={isSignup ? 8 : undefined}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />}
                </button>
              </div>
            </div>

            {!isSignup && (
              <label className="remember-row">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) =>
                    setRememberMe(event.target.checked)
                  }
                />
                <span className="custom-checkbox" />
                Remember me
              </label>
            )}

            {message && (
              <div
                className="form-message"
                role="status"
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              className="sign-in-button"
              disabled={isLoading}
            >
              <span>
                {isLoading
                  ? "Please wait..."
                  : isSignup
                    ? "Create Account"
                    : "Sign In"}
              </span>

              <ArrowRight size={19} />
            </button>
          </form>

          {/* SIGN UP / SIGN IN SWITCH */}

          <div className="auth-switch">
            <span>
              {isSignup
                ? "Already have an account?"
                : "Don't have an account?"}
            </span>

            <button
              type="button"
              onClick={toggleAuthMode}
            >
              {isSignup ? "Sign In" : "Sign Up"}
            </button>
          </div>

          <div className="security-note">
            <ShieldCheck size={19} />
            <p>
              Administrator credentials are verified
              by the VYOM FastAPI backend.
            </p>
          </div>

          <div className="form-footer">
            <span>VYOM ENVIRONMENTAL SYSTEM</span>
            <span>SECURE ACCESS</span>
          </div>
        </section>
      </main>

      <p className="page-disclaimer">
        VYOM prototype · Illustrative interface, not an
        operational warning service
      </p>
    </div>
  );
}

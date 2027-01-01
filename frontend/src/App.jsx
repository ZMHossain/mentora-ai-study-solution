import { useMemo, useState, useCallback, useEffect, useRef } from "react";
import DailyRoutine from "./DailyRoutine";
import "./index.css";
import DailyTracker from "./DailyTracker";
import { apiRequest, clearSession, saveSession } from "./api";
import DashboardPage from "./pages/Dashboard";
import AskTutorPage from "./pages/AskTutor";
import PastPaperSolverPage from "./pages/PastPaperSolver";
import AdminUploadPage from "./pages/AdminUpload";
import TopicsPage from "./pages/Topics";
import StudyPlanPage from "./pages/StudyPlan";
import MistakeBookPage from "./pages/MistakeBook";
import MockExamPage from "./pages/MockExam";
import NotesPage from "./pages/Notes";
import FlashcardsPage from "./pages/Flashcards";
import AchievementsPage from "./pages/Achievements";
import SavedPage from "./pages/Saved";
import ProgressPage from "./pages/Progress";
import ProfilePage from "./pages/Profile";
import AppSidebar from "./Components/AppSidebar";
import {
  APP_PAGE_NAMES,
  getSidebarPageLabel,
} from "./Components/sidebarNavigation";
import { subjects } from "./data/appData";

const fontSizes = ["Small", "Medium", "Large"];
const fontSizePixels = { Small: "14px", Medium: "15px", Large: "17px" };

function getPageFromUrl() {
  const requestedPage = new URLSearchParams(window.location.search).get("page");
  return APP_PAGE_NAMES.includes(requestedPage) ? requestedPage : "Dashboard";
}

function getPageUrl(page) {
  const url = new URL(window.location.href);
  if (page === "Dashboard") url.searchParams.delete("page");
  else url.searchParams.set("page", page);
  return `${url.pathname}${url.search}${url.hash}`;
}

export default function App() {
  const [page, setPage] = useState(getPageFromUrl);
  const [history, setHistory] = useState([]);
  const [authMode, setAuthMode] = useState(null);
  const [signedIn, setSignedIn] = useState(() =>
    Boolean(localStorage.getItem("mentora_token")),
  );
  const [userName, setUserName] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem("mentora_user") || "{}").name ||
        "Student"
      );
    } catch {
      return "Student";
    }
  });
  const [isAdmin, setIsAdmin] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("mentora_user") || "{}").isAdmin === true;
    } catch {
      return false;
    }
  });
  const [profilePicture, setProfilePicture] = useState(
    () => localStorage.getItem("mentora_profile_picture") || "",
  );
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [subject, setSubject] = useState(() => {
    const savedSubject = localStorage.getItem("mentora_subject");
    return subjects.includes(savedSubject) ? savedSubject : subjects[0];
  });
  const [language, setLanguage] = useState("English");
  const [flashIndex, setFlashIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => localStorage.getItem("mentora_sidebar_collapsed") === "true",
  );
  const sidebarRef = useRef(null);
  const pageRef = useRef(page);
  const [fontSize, setFontSize] = useState(() => {
    const savedSize = localStorage.getItem("mentora_font_size");
    return fontSizes.includes(savedSize) ? savedSize : "Medium";
  });

  useEffect(() => {
    document.documentElement.style.fontSize = fontSizePixels[fontSize];
    localStorage.setItem("mentora_font_size", fontSize);
  }, [fontSize]);

  useEffect(() => {
    localStorage.setItem("mentora_subject", subject);
  }, [subject]);

  useEffect(() => {
    localStorage.setItem("mentora_sidebar_collapsed", String(sidebarCollapsed));
  }, [sidebarCollapsed]);

  useEffect(() => {
    pageRef.current = page;
  }, [page]);

  useEffect(() => {
    function handlePopState() {
      const nextPage = getPageFromUrl();
      const currentPage = pageRef.current;
      pageRef.current = nextPage;
      setPage(nextPage);
      setSidebarOpen(false);
      setHistory((items) => {
        if (items[items.length - 1] === nextPage) return items.slice(0, -1);
        return nextPage === currentPage ? items : [...items, currentPage];
      });
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    if (!sidebarOpen) return undefined;
    const previouslyFocused = document.activeElement;
    const previousBodyOverflow = document.body.style.overflow;

    function getFocusableItems() {
      return [...(sidebarRef.current?.querySelectorAll(
        'button:not(:disabled), select:not(:disabled)',
      ) || [])].filter((element) => element.getClientRects().length > 0);
    }

    function handleDrawerKeyDown(event) {
      if (event.key === "Escape") {
        setSidebarOpen(false);
        return;
      }
      if (event.key !== "Tab") return;

      const focusableItems = getFocusableItems();
      if (!focusableItems.length) return;
      const firstItem = focusableItems[0];
      const lastItem = focusableItems[focusableItems.length - 1];
      if (!focusableItems.includes(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? lastItem : firstItem).focus();
      } else if (event.shiftKey && document.activeElement === firstItem) {
        event.preventDefault();
        lastItem.focus();
      } else if (!event.shiftKey && document.activeElement === lastItem) {
        event.preventDefault();
        firstItem.focus();
      }
    }

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleDrawerKeyDown);
    sidebarRef.current?.querySelector(".sidebar-mobile-close")?.focus();
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.removeEventListener("keydown", handleDrawerKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [sidebarOpen]);

  useEffect(() => {
    if (!localStorage.getItem("mentora_token")) return undefined;

    let active = true;
    apiRequest("/auth/me")
      .then((user) => {
        if (!active) return;
        setIsAdmin(user.isAdmin === true);
        if (user.name) setUserName(user.name.split(" ")[0]);
        const storedUser = JSON.parse(
          localStorage.getItem("mentora_user") || "{}",
        );
        localStorage.setItem(
          "mentora_user",
          JSON.stringify({ ...storedUser, ...user }),
        );
      })
      .catch((error) => {
        if (active) {
          console.error("Unable to refresh the signed-in user:", error);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const isBangla = language === "বাংলা";
  const pageTitle = getSidebarPageLabel(page);

  const greeting = signedIn
    ? `Good afternoon, ${userName} 👋`
    : isBangla
      ? "শুভ অপরাহ্ন, শিক্ষার্থী 👋"
      : "Good afternoon, learner 👋";

  const navigate = useCallback(
    function (nextPage) {
      setSidebarOpen(false);
      if (nextPage === page) return;
      if (!APP_PAGE_NAMES.includes(nextPage)) return;
      window.history.pushState({ mentoraPage: nextPage }, "", getPageUrl(nextPage));
      pageRef.current = nextPage;
      setHistory((items) => [...items, page]);
      setPage(nextPage);
    },
    [page],
  );

  const common = useMemo(
    () => ({ subject, setSubject, isBangla, navigate, isAdmin }),
    [subject, isBangla, navigate, isAdmin],
  );

  function goBack() {
    if (!history.length) return;
    window.history.back();
  }

  async function submitAuth(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setAuthError("");
    setAuthLoading(true);
    const payload = {
      email: form.get("email").toString().trim(),
      password: form.get("password").toString(),
    };
    if (authMode === "signup")
      payload.name = form.get("name").toString().trim();

    try {
      const result = await apiRequest(
        authMode === "signup" ? "/auth/signup" : "/auth/login",
        { method: "POST", body: JSON.stringify(payload) },
      );
      saveSession(result);
      setUserName(result.user.name.split(" ")[0]);
      setIsAdmin(result.user.isAdmin === true);
      setSignedIn(true);
      setAuthMode(null);
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setAuthLoading(false);
    }
  }

  // Also used when a stored login has expired, so the stale one is dropped first.
  function requestLogin() {
    clearSession();
    setSignedIn(false);
    setIsAdmin(false);
    setUserName("Student");
    setAuthError("");
    setAuthMode("login");
  }

  function logOut() {
    clearSession();
    setSignedIn(false);
    setIsAdmin(false);
    setUserName("Student");
    window.history.replaceState(
      { mentoraPage: "Dashboard" },
      "",
      getPageUrl("Dashboard"),
    );
    pageRef.current = "Dashboard";
    setPage("Dashboard");
    setHistory([]);
    setSidebarOpen(false);
  }

  return (
    <div className={`app-shell${sidebarCollapsed ? " sidebar-is-collapsed" : ""}`}>
      {sidebarOpen && (
        <button
          className="app-sidebar-backdrop"
          type="button"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <AppSidebar
        sidebarRef={sidebarRef}
        page={page}
        subject={subject}
        setSubject={setSubject}
        subjects={subjects}
        collapsed={sidebarCollapsed}
        onToggleCollapsed={() => setSidebarCollapsed((value) => !value)}
        mobileOpen={sidebarOpen}
        onCloseMobile={() => setSidebarOpen(false)}
        onNavigate={navigate}
        isAdmin={isAdmin}
        onLogout={logOut}
      />

      <main className="main" inert={sidebarOpen}>
        <header className="topbar">
          <div className="breadcrumb-wrap">
            <button
              className="hamburger"
              onClick={() => setSidebarOpen((value) => !value)}
              aria-label={sidebarOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={sidebarOpen}
              aria-controls="app-navigation"
            >
              <span aria-hidden="true">☰</span>
            </button>
            <button
              className="back-button"
              onClick={goBack}
              disabled={!history.length}
              aria-label="Go back"
            >
              ←
            </button>
            <button
              className="crumb-button"
              onClick={() => navigate("Dashboard")}
            >
              {isBangla ? "ওয়ার্কস্পেস" : "Workspace"} / <b>{pageTitle}</b>
            </button>
          </div>
          <div className="top-actions">
            <button
              className="language-toggle"
              onClick={() => setLanguage(isBangla ? "English" : "বাংলা")}
            >
              <span className={!isBangla ? "selected" : ""}>EN</span>
              <i>/</i>
              <span className={isBangla ? "selected" : ""}>বাং</span>
            </button>
            {signedIn && (
              <button
                className="upgrade-button"
                type="button"
                onClick={() => navigate("Profile")}
              >
                Upgrade
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M5 11 11 5M5 5h6v6" />
                </svg>
              </button>
            )}
            {!signedIn ? (
              <>
                <button
                  className="top-button"
                  onClick={() => setAuthMode("login")}
                >
                  {isBangla ? "লগ ইন" : "Log in"}
                </button>
                <button
                  className="top-primary"
                  onClick={() => setAuthMode("signup")}
                >
                  {isBangla ? "ফ্রি সাইন আপ" : "Sign up free"}
                </button>
              </>
            ) : (
              <button
                className="user-chip"
                onClick={() => navigate("Profile")}
                aria-label={`Open profile for ${userName}`}
              >
                {profilePicture ? (
                  <img
                    className="user-chip-picture"
                    src={profilePicture}
                    alt=""
                  />
                ) : (
                  <span className="user-chip-initials" aria-hidden="true">
                    {userName.slice(0, 2).toUpperCase()}
                  </span>
                )}
                <span>{userName}</span>
              </button>
            )}
          </div>
        </header>

        <section className="content">
          {page === "Dashboard" && (
            <DashboardPage
              greeting={greeting}
              signedIn={signedIn}
              onLogin={requestLogin}
              {...common}
            />
          )}
          {page === "DailyRoutine" && <DailyRoutine {...common} />}
          {page === "DailyTracker" && <DailyTracker {...common} />}
          {page === "Ask Tutor" && <AskTutorPage {...common} />}
          {page === "Past Paper Solver" && (
            <PastPaperSolverPage
              subject={subject}
              signedIn={signedIn}
            />
          )}
          {page === "Admin Upload" && isAdmin && (
            <AdminUploadPage subject={subject} />
          )}
          {page === "Topics" && (
            <TopicsPage
              signedIn={signedIn}
              onLogin={requestLogin}
              {...common}
            />
          )}
          {page === "Study Plan" && (
            <StudyPlanPage
              signedIn={signedIn}
              onLogin={requestLogin}
              {...common}
            />
          )}
          {page === "Mistake Book" && (
            <MistakeBookPage
              signedIn={signedIn}
              onLogin={requestLogin}
              {...common}
            />
          )}
          {page === "Mock Exam" && <MockExamPage {...common} />}
          {page === "Notes" && <NotesPage {...common} />}
          {page === "Flashcards" && (
            <FlashcardsPage
              flashIndex={flashIndex}
              setFlashIndex={setFlashIndex}
              flipped={flipped}
              setFlipped={setFlipped}
              {...common}
            />
          )}
          {page === "Achievements" && (
            <AchievementsPage
              signedIn={signedIn}
              onLogin={requestLogin}
              {...common}
            />
          )}
          {page === "Saved" && (
            <SavedPage
              signedIn={signedIn}
              onLogin={requestLogin}
              {...common}
            />
          )}
          {page === "Progress" && (
            <ProgressPage
              signedIn={signedIn}
              onLogin={requestLogin}
              {...common}
            />
          )}
          {(page === "Profile" || page === "General Settings") && (
            <ProfilePage
              view={page === "Profile" ? "profile" : "settings"}
              userName={userName}
              setUserName={setUserName}
              profilePicture={profilePicture}
              setProfilePicture={setProfilePicture}
              signedIn={signedIn}
              onLogout={logOut}
              setAuthMode={setAuthMode}
              language={language}
              setLanguage={setLanguage}
              fontSize={fontSize}
              setFontSize={setFontSize}
              {...common}
            />
          )}
          {page === "FAQ" && <InformationPage page="FAQ" />}
          {page === "About Us" && <InformationPage page="About Us" />}
        </section>
      </main>

      {authMode && (
        <AuthModal
          key={authMode}
          mode={authMode}
          setMode={setAuthMode}
          onSubmit={submitAuth}
          isBangla={isBangla}
          error={authError}
          loading={authLoading}
        />
      )}
    </div>
  );
}

function AuthModal({ mode, setMode, onSubmit, isBangla, error, loading }) {
  const [showPassword, setShowPassword] = useState(false);
  const signup = mode === "signup";
  return (
    <div className="auth-overlay">
      <div className="auth-card">
        <button className="close-button" onClick={() => setMode(null)}>
          ×
        </button>
        <div className="auth-brand">
          <span className="brand-logo">✦</span> Mentora AI
        </div>
        <h2>
          {signup
            ? isBangla
              ? "অ্যাকাউন্ট তৈরি করো"
              : "Create your account"
            : isBangla
              ? "আবার স্বাগতম"
              : "Welcome back"}
        </h2>
        <p className="muted">
          {signup
            ? "Start your personalised learning journey today."
            : "Log in to continue your learning journey."}
        </p>
        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}
        <form onSubmit={onSubmit}>
          <div className="auth-field">
            {signup && (
              <>
                <label>FULL NAME</label>
                <input
                  name="name"
                  autoComplete="name"
                  placeholder="e.g. Zihad Ahmed"
                  required
                />
              </>
            )}
            <label>EMAIL ADDRESS</label>
            <input
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
            />
            <label>PASSWORD</label>
            <div className="password-input-wrap">
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete={signup ? "new-password" : "current-password"}
                minLength="6"
                placeholder="At least 6 characters"
                required
              />
              <button
                className="password-visibility"
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
              >
                {showPassword ? (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" />
                    <path d="M9.9 5.2A10.8 10.8 0 0112 5c5.2 0 9 5 9 7a9.8 9.8 0 01-3.1 4.3M6.2 6.2C4.1 7.6 3 9.8 3 12c0 2 3.8 7 9 7a10 10 0 003.1-.5" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M3 12s3.3-7 9-7 9 7 9 7-3.3 7-9 7-9-7-9-7z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
            <button className="primary" type="submit" disabled={loading}>
              {loading
                ? "Please wait…"
                : signup
                  ? "Create my free account →"
                  : "Log in securely →"}
            </button>
          </div>
        </form>
        <div className="auth-switch">
          {signup ? "Already have an account?" : "New to Mentora AI?"}{" "}
          <button onClick={() => setMode(signup ? "login" : "signup")}>
            {signup ? "Log in" : "Create an account"}
          </button>
        </div>
      </div>
    </div>
  );
}

function InformationPage({ page }) {
  if (page === "FAQ") {
    return (
      <>
        <div className="page-header">
          <span className="eyebrow">HELP CENTER</span>
          <h1>Frequently Asked Questions</h1>
          <p>Quick answers to common questions about using Mentora AI.</p>
        </div>
        <div className="faq-list">
          <article className="card">
            <h2>How do I ask the AI Tutor a question?</h2>
            <p>
              Open Ask Tutor, choose a subject and topic, enter your question,
              and select whether you want a hint, a check, or a step-by-step
              explanation.
            </p>
          </article>
          <article className="card">
            <h2>Does changing pages save my work?</h2>
            <p>
              Changing pages only changes what is shown. Features that save
              data, such as your routine or saved tutor questions, send it to
              your account.
            </p>
          </article>
          <article className="card">
            <h2>How do I change my subject or language?</h2>
            <p>
              Open Mentora AI, choose General Settings, and update your subject
              or language preference.
            </p>
          </article>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="page-header">
        <span className="eyebrow">ABOUT MENTORA</span>
        <h1>About Us</h1>
        <p>
          Supporting students as they build confidence and make progress in
          their studies.
        </p>
      </div>
      <div className="card about-card">
        <h2>Learning, one step at a time</h2>
        <p>
          Mentora AI brings study tools, progress tracking, and AI-powered
          guidance together to help Cambridge students practise, review, and
          learn at their own pace.
        </p>
      </div>
    </>
  );
}
